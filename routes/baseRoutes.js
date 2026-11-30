const express = require("express");
const router = express.Router();
const ejs = require("ejs");
const settings = require("../config/settings");


router.get("/", (req, res) => {
    req.session.settings = settings;
    ejs.renderFile('./views/system/index.ejs', { session: req.session}, (err, html)=>{
        if (err){
            return console.log(err.message);
        }
        res.send(html);
    })
});

module.exports = router;