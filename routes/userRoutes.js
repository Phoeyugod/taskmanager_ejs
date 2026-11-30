const express = require("express");
const router = express.Router();
const ejs = require("ejs");
const passwdRegExp = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
const db = require("../config/db");
 

router.get("/login", (req, res) => {
    ejs.renderFile('./views/users/login.ejs', {session: req.session}, (err, html)=>{
        if (err){
            console.log(err.message);
            return res.status(500).send("Betöltéskor fellépő hiba");
        }
        res.send(html);
    })
    
})
//render the registration form
router.get("/registration", (req, res) => {
    ejs.renderFile('./views/users/registration.ejs', { session: req.session }, (err, html)=>{
        if (err){
            console.log(err.message);
            return res.status(500).send("Betöltéskor fellépő hiba");
        }
        req.session.msg = null;
            res.send(html);
        
    })

})

router.get("/profile", (req, res) => {
    ejs.renderFile('./views/users/profile.ejs', { session: req.session}, (err, html)=>{
        if (err){
            console.log(err.message);
            return res.status(500).send("Betöltéskor fellépő hiba");
        }
        res.send(html);
    })
})

router.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send("Logout error");
        }

        res.redirect("/");
    });
});

//registering the user
router.post('/registration', (req, res) => {
    let {username,email,password,confirm} = req.body;
    
    if (username === "" || email === "" || password === "" || confirm === ""){
        req.session.msg = {
            massage: "Please fill in all fields",
            title: "Registration error",
            type: "danger"
        }
       
        return res.redirect('/users/registration');
    }
    if (password !== confirm){
        req.session.msg = {
            massage: "Passwords do not match",
            title: "Registration error",
            type: "danger"
        }
        return res.redirect('/users/registration');
    }
    if(!password.match(passwdRegExp)){
        req.session.msg = {
            massage: "Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter and one number",
            title: "Registration error",
            type: "danger"
        }
        return res.redirect('/users/registration'); 
    }
    db.query("Select * from users where email = ?", [email], (err, result) => {
        if (err){
            req.session.msg = {
                massage: "Database error" + err.message,
                title: "Registration error",
                type: "danger"
            }
            return res.redirect('/users/registration');
        }
        if (result.length > 0){
            req.session.msg = {
                massage: "Email already exists",
                title: "Registration error",
                type: "danger"
            }
            return res.redirect('/users/registration');
        }

        db.query("Insert into users (username, email, password) values (?, ?, SHA1(?))", [username, email, password], (err, result) => {
            if (err){
                req.session.msg = {
                    massage: "Database error"+err.message,
                    title: "Registration error",
                    type: "danger"
                }
                return res.redirect('/users/registration');
            }
            req.session.msg = {
                massage: "User registered successfully",
                title: "Registration successful",
                type: "success"
            }
            return res.redirect('/users/login');
        })
    })
})
router.post('/login', (req, res) => {
    let { email, password } = req.body;
 
    if (email == '' || password == '') {
        req.session.msg = {
            message: 'Missing required fields!',
            title: 'Error',
            type: 'danger'
        }
        return res.redirect('/users/login');
    }
 
    db.query('SELECT * FROM users WHERE email = ? AND password = SHA1(?)', [email, password], (err, results) => {
        if (err) {
            req.session.msg = {
                message: 'Database error!' + err.message,
                title: 'Error',
                type: 'danger'
            }
            return res.redirect('/users/login');
        }
 
        if (results.length == 0) {
            req.session.msg = {
                message: 'Invalid credentials!',
                title: 'Error',
                type: 'danger'
            }
            return res.redirect('/users/login');
        }
 
        req.session.user = {
            ID: results[0].ID,
            username: results[0].username,
            email: results[0].email,
            role: results[0].role
        }
 
        return res.redirect('/tasks');
    });
 
});

module.exports = router;