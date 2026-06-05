
// Users
// Organizations
// Boards
// Issues

import express from "express";
import jwt from "jsonwebtoken";
import AuthMiddleware from "./middleware.js";

let USERS_ID = 1;
let ORGANIZATIONS_ID = 1;
let BOARDS_ID = 1;
let ISSUES_ID = 1;

const jwt_password = "SUPER_SECRET_PASSWORD";

const USERS = []

const ORGANIZATIONS = []

const BOARDS = []

const ISSUES = []


const app = express();
app.use(express.json());

// CREATE
app.post("/signup", (req,res)=>{

    const username = req.body.username;
    const password = req.body.password;

    const userExits = USERS.find(u => u.username === username);

    if(userExits){
        return res.json({
            message : "user with this username is already exists"
        }).status(411);
    }

    USERS.push({
        id : USERS_ID++,
        username,
        password
    })

    res.status(200).json({
        message : "Account is created successfully"
    })
    
})

app.post("/signin", (req,res)=>{

    const username = req.body.username;
    const password = req.body.password;

    const user = USERS.find(u => u.username === username && u.password === password);

    if(!user){
        return res.status(411).json({
            message : "Invalid Credentials"
        })
    }

    const token = jwt.sign({
        userId : user.id
    }, jwt_password);

    

    res.status(200).send({
        message : "Logged in",
        token
    })

})

app.use(AuthMiddleware);

app.post("/organization", (req,res)=>{

    const userId = req.userId;

    ORGANIZATIONS.push({
        id : ORGANIZATIONS_ID++,
        title : req.body.title,
        description : req.body.description,
        admin : userId,
        members : []
    })

    res.status(200).json({
        OrgId : ORGANIZATIONS_ID - 1,
        message : "Organization is created successfully"
    })

})

app.post("/add-member-to-organization", (req,res)=>{

    const userId = req.userId;
    const organizationId = req.body.organizationId;
    const memberUsername = req.body.memberUsername;

    const organization = ORGANIZATIONS.find(o => o.id === organizationId);

    if(!organization || organization.admin !== userId){
        return res.status(411).send({
            message : "Either this org doesn't exist or you are not admin of this org"
        })
    }

    const memberUser = USERS.find( u => u.username === memberUsername);

    if(!memberUser){
        return res.status(411).send({
            message : "No user with this username exists"
        })
    }

    const alreadyMember = organization.members.find(m => memberUser.id === m);

    if(alreadyMember){
        return res.status(411).json({
            message : "User already a member of this org"
        })
    }

    organization.members.push(memberUser.id);

    res.status(200).json({
        member : "User added to the organization"
    })

})

app.post("/board", (req,res)=>{

    const orgId = parseInt(req.query.organizationId);
    const title = req.body.title;

    const findOrg = ORGANIZATIONS.find(org => org.id === orgId);

    if(!findOrg){
        return res.status(411).json({
            message : "Organization is not present in the db"
        })
    }

    const findBoard = BOARDS.find(b => b.title === title);

    if(findBoard){
        return res.status(411).json({
            message : "Board with this title already exists"
        })
    }

    BOARDS.push({
        id : BOARDS_ID++,
        title,
        organizationId : orgId
    })

    res.status(200).json({
        message : "Board is created",
        id : BOARDS_ID - 1
    })

})

app.post("/issue",(req,res)=>{

    const boardId = req.body.boardId;
    const title = req.body.title;

    const findBoard = BOARDS.find(b => b.id === boardId);

    if(!findBoard){
        return res.status(411).json({
            message : "Board doesn't exist"
        })
    }

    ISSUES.push({
        id : ISSUES_ID++,
        title : title,
        boardId : boardId,
        status : "CREATED"
    })

    res.status(200).json({
        message : "Issue is raised",
        id : ISSUES_ID - 1
    })
})

// READ
app.get('/board',(req,res)=>{
    const orgId = parseInt(req.query.organizationId);

    const findOrg = ORGANIZATIONS.find(org => org.id === orgId);

    if(!findOrg){
        return res.status(411).json({
            message : "Organization is not present in the db"
        })
    }

    const findBoards = BOARDS.filter( b => b.organizationId !== orgId)

    if(!findBoards){
        return res.status(411).json({
            message : "This organizations has no boards yet"
        })
    }

    res.status(200).json({
       findBoards
    })

})

app.get('/issues',(req,res)=>{
    
    const boardId = parseInt(req.query.boardId);

    const findBoard = BOARDS.find(b => b.BOARDS_ID === boardId);

    if(!boardId){
        return res.status(411).json({
            message : "Board doesn't exist"
        })
    }

    const issues = ISSUES.find(i => i.boardId !== boardId);

    if(!issues){
        return res.send(411).json({
            message : "No issues exist on this board"
        })
    }

    res.status(200).json({
        issues : issues.map(i => {
            return i.title
        })
    })

})

app.get('/organizations', (req,res)=>{

    const userId = req.userId;
    const org = parseInt(req.query.organizationId);

    const orgExist = ORGANIZATIONS.find(o => o.id === org);

    if(!orgExist){
        return res.status(400).json({
            message : "No org exists with this username"
        })
    }

    res.json({
        organization : {
            ...orgExist,
            members : orgExist.members.map(m => {
                const user = USERS.find(user => user.id === m);
                return {
                    id : user.id,
                    username : user.username
                }
            })
        }
    })

})

// UPDATE
app.put('/issues', (req,res)=>{

    const issueId = parseInt(req.query.id);
    const status = req.body.status;

    const findIssue = ISSUES.find( i => i.id === issueId);

    if(!findIssue){
        return res.status(411).json({
            message : "No issues exist with this id"
        })
    }

    findIssue.status = status;

    res.status(200).json({
        message : "Issue updated"
    })


})

// DELETE
app.delete('/members', (req,res)=>{
    
    const userId = req.userId;
    const organizationId = req.body.organizationId;
    const memberUsername = req.body.memberUsername;

    const organization = ORGANIZATIONS.find(o => o.id === organizationId);

    if(!organization || organization.admin !== userId){
        return res.status(411).send({
            message : "Either this org doesn't exist or you are not admin of this org"
        })
    }

    const memberUser = USERS.find( u => u.username === memberUsername);

    if(!memberUser){
        return res.status(411).send({
            message : "No user with this username exists"
        })
    }

    const alreadyMember = organization.members.find(m => memberUser.id === m);

    if(!alreadyMember){
        return res.status(411).json({
            message : "User is not exist in the org"
        })
    }

    organization.members = organization.members.filter(m => m !== memberUser.id);

    res.status(200).json({
        member : "User removed from the organization"
    })

})

app.listen(8080, ()=>{
    console.log("App is running on the port 8080");
})

