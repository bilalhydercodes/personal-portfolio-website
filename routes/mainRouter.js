const express=require('express');
const mainRouter=express.Router()
const mainController=require("../controllers/mainController")
const isAuth = require('../middleware/is-auth');
const upload = require('../utils/multer');


mainRouter.get("/", mainController.getIndex);
mainRouter.get("/about", mainController.getAbout);
mainRouter.get("/contact", mainController.getContact);
mainRouter.get("/projects", isAuth, mainController.getProjects); // Protected
mainRouter.get("/profile", isAuth, mainController.getProfile); // Protected
mainRouter.get("/profile/edit", isAuth, mainController.getEditProfile); // Protected
mainRouter.post("/profile/edit", isAuth, (req, res, next) => {
    upload.single('photo')(req, res, (err) => {
        if (err) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.render('store/edit-profile', {
                    pageTitle: 'Edit Profile',
                    user: req.user,
                    error: 'File too large. Maximum size is 5MB.'
                });
            }
            return res.render('store/edit-profile', {
                pageTitle: 'Edit Profile',
                user: req.user,
                error: err.message || 'Error uploading file. Please try again.'
            });
        }
        next();
    });
}, mainController.postEditProfile); // Protected
mainRouter.post("/contact", mainController.postContact);
module.exports=mainRouter;
