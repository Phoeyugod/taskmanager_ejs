require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const app = express();
const appPort = process.env.PORT || 3030;
const appName = process.env.APP_NAME || 'Task Manager';


//middleware
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
}));
const settings = require("./config/settings");

app.use((req, res, next) => {
    req.session.settings = settings;
    next();
});

//routing
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const baseRoutes = require('./routes/baseRoutes');

app.use('/users', userRoutes);
app.use('/tasks', taskRoutes);
app.use('/', baseRoutes);

//server listening
app.listen(appPort, () => {
    console.log(`${appName} is running on  http://localhost:${appPort}`);
})