const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// Check if the username is valid (not empty and not already taken)
const isValid = (username) => {
    if (!username) {
        return false;
    }
    for (let i = 0; i < users.length; i++) {
        if (users[i].username === username) {
            return false; // username already exists
        }
    }
    return true;
}

// Check if the username and password match a registered user
const authenticatedUser = (username, password) => {
    for (let i = 0; i < users.length; i++) {
        if (users[i].username === username && users[i].password === password) {
            return true;
        }
    }
    return false;
}

// Task 7: Login as a registered user
regd_users.post("/login", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (authenticatedUser(username, password)) {
        // Create a JWT access token and save it in the session
        let accessToken = jwt.sign({ data: username }, "access", { expiresIn: 60 * 60 });
        req.session.authorization = { accessToken, username };
        return res.status(200).json({ message: "User successfully logged in" });
    } else {
        return res.status(401).json({ message: "Invalid login. Check username and password" });
    }
});

// Task 8: Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const review = req.query.review;
    const username = req.session.authorization.username;

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }
    if (!review) {
        return res.status(400).json({ message: "Review text is required" });
    }

    // Each user can have one review per book. A new review replaces the old one.
    books[isbn].reviews[username] = review;
    return res.status(200).json({
        message: "The review for the book with ISBN " + isbn + " has been added/updated.",
        reviews: books[isbn].reviews
    });
});

// Task 9: Delete a book review (only the logged-in user's own review)
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization.username;

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }
    if (!books[isbn].reviews[username]) {
        return res.status(404).json({ message: "No review found for this user on ISBN " + isbn });
    }

    delete books[isbn].reviews[username];
    return res.status(200).json({
        message: "Review for the ISBN " + isbn + " posted by the user " + username + " deleted."
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
