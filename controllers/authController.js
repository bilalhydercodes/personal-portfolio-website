const User = require('../models/userModel');
const bcrypt = require('bcryptjs');

exports.getLogin = (req, res, next) => {
    res.render('store/login', {
        pageTitle: 'Login',
        path: '/login'
    });
};

exports.postLogin = (req, res, next) => {
    const email = req.body.email;
    const password = req.body.password;

    User.findOne({ email: email })
        .then(user => {
            if (!user) {
                console.log('User not found');
                return res.redirect('/login');
            }
            bcrypt.compare(password, user.password)
                .then(doMatch => {
                    if (doMatch) {
                        console.log('Login successful');
                        req.session.isLoggedIn = true;
                        req.session.user = { _id: user._id.toString() }; // Store only the user ID as a string
                        return req.session.save(err => {
                            console.log(err);
                            res.redirect('/projects');
                        });
                    }
                    console.log('Incorrect password');
                    res.redirect('/login');
                })
                .catch(err => {
                    console.log(err);
                    res.redirect('/login');
                });
        })
        .catch(err => console.log(err));
};

exports.getSignup = (req, res, next) => {
    res.render('store/signup', {
        pageTitle: 'Signup',
        path: '/signup'
    });
};

exports.postSignup = (req, res, next) => {
    const email = req.body.email;
    const password = req.body.password;
    const confirmPassword = req.body.confirmPassword;

    if (password !== confirmPassword) {
        console.log('Passwords do not match');
        return res.redirect('/signup');
    }

    User.findOne({ email: email })
        .then(userDoc => {
            if (userDoc) {
                console.log('User with this email already exists');
                return res.redirect('/signup');
            }
            return bcrypt.hash(password, 12);
        })
        .then(hashedPassword => {
            const user = new User({
                name: email.split('@')[0],
                email: email,
                password: hashedPassword
            });
            return user.save();
        })
        .then(result => {
            console.log('User created!');
            res.redirect('/login');
        })
        .catch(err => console.log(err));
};

exports.postLogout = (req, res, next) => {
    req.session.destroy(err => {
        console.log(err);
        res.redirect('/');
    });
};

