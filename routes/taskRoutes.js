
const express = require("express");
const router = express.Router();
const ejs = require("ejs");
const db = require('../config/db');

router.get('/', (req, res) => {

    if (!req.session.user) {
        return res.redirect('/');
    }

    db.query(
        'SELECT * FROM tasks WHERE userId = ? ORDER BY deadline ASC',
        [req.session.user.ID],
        (err, results) => {

            if (err) {
                req.session.msg = {
                    message: 'Database error! ' + err.message,
                    title: 'Error',
                    type: 'danger'
                };

                return res.redirect('/');
            }

            ejs.renderFile('./views/tasks/tasklist.ejs', {
                session: req.session,
                user: req.session.user,
                results: results
            }, (err, html) => {

                if (err) {
                    console.log(err.message);
                    return res.status(500).send("Betöltéskor fellépő hiba");
                }

                return res.send(html);
            });

        }
    );

});

module.exports = router;
