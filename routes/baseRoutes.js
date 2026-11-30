const express = require("express");
const router = express.Router();
const ejs = require("ejs");
const settings = require("../config/settings");


router.get("/", (req, res) => {
    ejs.renderFile('./views/system/index.ejs', {settings}, (err, html)=>{
        if (err){
            return console.log(err.message);
        }
        res.send(html);
    })
});

module.exports = router;