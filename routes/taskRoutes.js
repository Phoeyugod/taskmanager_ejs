
const express = require("express");
const router = express.Router();
const ejs = require("ejs");

router.get('/', (req, res) => {

    if (req.session.user) {

        ejs.renderFile('./views/tasks/tasklist.ejs', {
            session: req.session
        }, (err, html) => {

            if (err) {
                console.log(err.message);
                return res.status(500).send("Betöltéskor fellépő hiba");
            }

            return res.send(html);
        });

    } else {
        return res.redirect('/');
    }

});

module.exports = router;
