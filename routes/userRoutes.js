
const express = require("express");
const router = express.Router();
const ejs = require("ejs");
const passwdRegExp = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
const db = require("../config/db");


// LOGIN PAGE
router.get("/login", (req, res) => {

    ejs.renderFile('./views/users/login.ejs', { session: req.session }, (err, html) => {

        if (err) {
            console.log(err.message);
            return res.status(500).send("Betöltéskor fellépő hiba");
        }

        res.send(html);
    });

});


// REGISTRATION PAGE
router.get("/registration", (req, res) => {

    ejs.renderFile('./views/users/registration.ejs', { session: req.session }, (err, html) => {

        if (err) {
            console.log(err.message);
            return res.status(500).send("Betöltéskor fellépő hiba");
        }

        req.session.msg = null;
        res.send(html);

    });

});


// PROFILE PAGE
router.get("/profile", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/users/login");
    }

    ejs.renderFile('./views/users/profile.ejs', { session: req.session }, (err, html) => {

        if (err) {
            console.log(err.message);
            return res.status(500).send("Betöltéskor fellépő hiba");
        }
        req.session.msg = null
        res.send(html);
    });

});


// LOGOUT
router.get("/logout", (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            return res.status(500).send("Logout error");
        }
        
        res.redirect("/");
    });

});


// REGISTRATION
router.post('/registration', (req, res) => {

    let { username, email, password, confirm } = req.body;

    if (!username || !email || !password || !confirm) {

        req.session.msg = {
            message: "Please fill in all fields",
            title: "Registration error",
            type: "danger"
        };

        return res.redirect('/users/registration');
    }

    if (password !== confirm) {

        req.session.msg = {
            message: "Passwords do not match",
            title: "Registration error",
            type: "danger"
        };

        return res.redirect('/users/registration');
    }

    if (!password.match(passwdRegExp)) {

        req.session.msg = {
            message: "Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter and one number",
            title: "Registration error",
            type: "danger"
        };

        return res.redirect('/users/registration');
    }

    db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {

        if (err) {

            req.session.msg = {
                message: "Database error: " + err.message,
                title: "Registration error",
                type: "danger"
            };

            return res.redirect('/users/registration');
        }

        if (result.length > 0) {

            req.session.msg = {
                message: "Email already exists",
                title: "Registration error",
                type: "danger"
            };

            return res.redirect('/users/registration');
        }

        db.query(
            "INSERT INTO users (username, email, password) VALUES (?, ?, SHA1(?))",
            [username, email, password],
            (err, result) => {

                if (err) {

                    req.session.msg = {
                        message: "Database error: " + err.message,
                        title: "Registration error",
                        type: "danger"
                    };

                    return res.redirect('/users/registration');
                }

                req.session.msg = {
                    message: "User registered successfully",
                    title: "Registration successful",
                    type: "success"
                };

                return res.redirect('/users/login');
            }
        );

    });

});


// LOGIN
router.post('/login', (req, res) => {

    let { email, password } = req.body;

    if (!email || !password) {

        req.session.msg = {
            message: 'Missing required fields!',
            title: 'Error',
            type: 'danger'
        };

        return res.redirect('/users/login');
    }

    db.query(
        'SELECT * FROM users WHERE email = ? AND password = SHA1(?)',
        [email, password],
        (err, results) => {

            if (err) {

                req.session.msg = {
                    message: 'Database error: ' + err.message,
                    title: 'Error',
                    type: 'danger'
                };

                return res.redirect('/users/login');
            }

            if (results.length == 0) {

                req.session.msg = {
                    message: 'Invalid credentials!',
                    title: 'Error',
                    type: 'danger'
                };

                return res.redirect('/users/login');
            }

            req.session.user = {
                ID: results[0].ID,
                username: results[0].username,
                email: results[0].email,
                role: results[0].role
            };

            return res.redirect('/tasks');
        }
    );

});


// UPDATE PROFILE
router.post('/profile', (req, res) => {

    if (!req.session.user) {
        return res.redirect('/users/login');
    }

    const { username, email } = req.body;
    const userID = req.session.user.ID;

    if (!username || !email) {

        req.session.msg = {
            message: "Please fill in all fields",
            title: "Profile update error",
            type: "danger"
        };

        return res.redirect('/users/profile');
    }

    db.query(
        "SELECT * FROM users WHERE email = ? AND ID != ?",
        [email, userID],
        (err, result) => {

            if (err) {

                req.session.msg = {
                    message: "Database error: " + err.message,
                    title: "Profile update error",
                    type: "danger"
                };

                return res.redirect('/users/profile');
            }

            if (result.length > 0) {

                req.session.msg = {
                    message: "Email already exists",
                    title: "Profile update error",
                    type: "danger"
                };

                return res.redirect('/users/profile');
            }

            db.query(
                "UPDATE users SET username = ?, email = ? WHERE ID = ?",
                [username, email, userID],
                (err, result) => {

                    if (err) {

                        req.session.msg = {
                            message: "Database error: " + err.message,
                            title: "Profile update error",
                            type: "danger"
                        };

                        return res.redirect('/users/profile');
                    }

                    req.session.user.username = username;
                    req.session.user.email = email;

                    req.session.msg = {
                        message: "Profile updated successfully!",
                        title: "Success",
                        type: "success"
                    };

                    return res.redirect('/users/profile');
                }
            );

        }
    );

});


// CHANGE PASSWORD
router.post('/passchange', (req, res) => {

    if (!req.session.user) {
        return res.redirect('/users/login');
    }

    const { oldpassword, newpassword, confirm } = req.body;

    if (!oldpassword || !newpassword || !confirm) {

        req.session.msg = {
            message: 'Missing required fields!',
            title: 'Error',
            type: 'danger'
        };

        return res.redirect('/users/profile');
    }

    if (newpassword != confirm) {

        req.session.msg = {
            message: 'The new password and its confirm does not match!',
            title: 'Error',
            type: 'danger'
        };

        return res.redirect('/users/profile');
    }

    if (!newpassword.match(passwdRegExp)) {

        req.session.msg = {
            message: 'Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter and one number',
            title: 'Error',
            type: 'danger'
        };

        return res.redirect('/users/profile');
    }

    const userID = req.session.user.ID;

    // CHECK OLD PASSWORD
    db.query(
        'SELECT * FROM users WHERE ID = ? AND password = SHA1(?)',
        [userID, oldpassword],
        (err, results) => {

            if (err) {

                req.session.msg = {
                    message: 'Database error: ' + err.message,
                    title: 'Error',
                    type: 'danger'
                };

                return res.redirect('/users/profile');
            }

            if (results.length == 0) {

                req.session.msg = {
                    message: 'The old password is incorrect!',
                    title: 'Error',
                    type: 'danger'
                };

                return res.redirect('/users/profile');
            }

            // UPDATE PASSWORD
            db.query(
                'UPDATE users SET password = SHA1(?) WHERE ID = ?',
                [newpassword, userID],
                (err, results) => {

                    if (err) {

                        req.session.msg = {
                            message: 'Database error: ' + err.message,
                            title: 'Error',
                            type: 'danger'
                        };

                        return res.redirect('/users/profile');
                    }

                    req.session.msg = {
                        message: 'Password changed successfully!',
                        title: 'Success',
                        type: 'success'
                    };

                    return res.redirect('/users/profile');
                }
            );

        }
    );

});


module.exports = router;
