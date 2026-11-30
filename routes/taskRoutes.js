const express = require("express");
const router = express.Router();
const ejs = require("ejs");
const settings = require("../config/settings");


router.get('/', (req, res) => {
    if (!req.session.user){
        return res.redirect('/users/login');
    

    ejs.renderFile('./views/tasks/tasklist.ejs', {settings}, (err, html)=>{
        if (err) return console.log(err.message);
        res.send(html);
    })
}
res.redirect('/');
}
  
)



module.exports = router;