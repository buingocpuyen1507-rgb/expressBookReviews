const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }
    if (!isValid(username)) {
        return res.status(409).json({ message: "User already exists!" });
    }

    users.push({ username: username, password: password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// ---------------------------------------------------------------
// Helper functions that return Promises (used by the routes below)
// ---------------------------------------------------------------

// Get all books
const getAllBooks = () => {
    return new Promise((resolve, reject) => {
        resolve(books);
    });
};

// Get one book by ISBN
const getBookByISBN = (isbn) => {
    return new Promise((resolve, reject) => {
        if (books[isbn]) {
            resolve(books[isbn]);
        } else {
            reject("Book with ISBN " + isbn + " not found");
        }
    });
};

// Get all books by an author
const getBooksByAuthor = (author) => {
    return new Promise((resolve, reject) => {
        let result = [];
        let keys = Object.keys(books);
        for (let i = 0; i < keys.length; i++) {
            let book = books[keys[i]];
            if (book.author.toLowerCase() === author.toLowerCase()) {
                result.push({ isbn: keys[i], title: book.title, reviews: book.reviews });
            }
        }
        if (result.length > 0) {
            resolve(result);
        } else {
            reject("No books found by author " + author);
        }
    });
};

// Get all books with a title
const getBooksByTitle = (title) => {
    return new Promise((resolve, reject) => {
        let result = [];
        let keys = Object.keys(books);
        for (let i = 0; i < keys.length; i++) {
            let book = books[keys[i]];
            if (book.title.toLowerCase() === title.toLowerCase()) {
                result.push({ isbn: keys[i], author: book.author, reviews: book.reviews });
            }
        }
        if (result.length > 0) {
            resolve(result);
        } else {
            reject("No books found with title " + title);
        }
    });
};

// ---------------------------------------------------------------
// Tasks 1-5: Public routes (use async/await with the Promise helpers)
// ---------------------------------------------------------------

// Task 1 / Task 10: Get the book list available in the shop
public_users.get('/', async function (req, res) {
    try {
        const allBooks = await getAllBooks();
        return res.status(200).send(JSON.stringify({ books: allBooks }, null, 4));
    } catch (error) {
        return res.status(500).json({ message: error });
    }
});

// Task 2 / Task 11: Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
    try {
        const book = await getBookByISBN(req.params.isbn);
        return res.status(200).send(JSON.stringify(book, null, 4));
    } catch (error) {
        return res.status(404).json({ message: error });
    }
});

// Task 3 / Task 12: Get book details based on author
public_users.get('/author/:author', async function (req, res) {
    try {
        const booksByAuthor = await getBooksByAuthor(req.params.author);
        return res.status(200).send(JSON.stringify({ booksbyauthor: booksByAuthor }, null, 4));
    } catch (error) {
        return res.status(404).json({ message: error });
    }
});

// Task 4 / Task 13: Get all books based on title
public_users.get('/title/:title', async function (req, res) {
    try {
        const booksByTitle = await getBooksByTitle(req.params.title);
        return res.status(200).send(JSON.stringify({ booksbytitle: booksByTitle }, null, 4));
    } catch (error) {
        return res.status(404).json({ message: error });
    }
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
    } else {
        return res.status(404).json({ message: "Book with ISBN " + isbn + " not found" });
    }
});

// ---------------------------------------------------------------
// Tasks 10-13: Client functions using Axios with async/await
// These call the routes above through HTTP.
// ---------------------------------------------------------------

// Task 10: Get all books using async/await with Axios
async function getAllBooksAxios() {
    try {
        const response = await axios.get(BASE_URL + "/");
        return response.data;
    } catch (error) {
        throw new Error("Error fetching books: " + error.message);
    }
}

// Task 11: Search by ISBN using Promise callbacks with Axios
function getBookByISBNAxios(isbn) {
    return axios.get(BASE_URL + "/isbn/" + isbn)
        .then(response => response.data)
        .catch(error => {
            throw new Error("Error fetching book by ISBN: " + error.message);
        });
}

// Task 12: Search by author using async/await with Axios
async function getBooksByAuthorAxios(author) {
    try {
        const response = await axios.get(BASE_URL + "/author/" + encodeURIComponent(author));
        return response.data;
    } catch (error) {
        throw new Error("Error fetching books by author: " + error.message);
    }
}

// Task 13: Search by title using async/await with Axios
async function getBooksByTitleAxios(title) {
    try {
        const response = await axios.get(BASE_URL + "/title/" + encodeURIComponent(title));
        return response.data;
    } catch (error) {
        throw new Error("Error fetching books by title: " + error.message);
    }
}

// Routes to test the Axios functions
public_users.get('/axios/books', async function (req, res) {
    try {
        const data = await getAllBooksAxios();
        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

public_users.get('/axios/isbn/:isbn', function (req, res) {
    getBookByISBNAxios(req.params.isbn)
        .then(data => res.status(200).json(data))
        .catch(error => res.status(404).json({ message: error.message }));
});

public_users.get('/axios/author/:author', async function (req, res) {
    try {
        const data = await getBooksByAuthorAxios(req.params.author);
        return res.status(200).json(data);
    } catch (error) {
        return res.status(404).json({ message: error.message });
    }
});

public_users.get('/axios/title/:title', async function (req, res) {
    try {
        const data = await getBooksByTitleAxios(req.params.title);
        return res.status(200).json(data);
    } catch (error) {
        return res.status(404).json({ message: error.message });
    }
});

module.exports.general = public_users;
