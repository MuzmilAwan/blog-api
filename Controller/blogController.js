
const Blog = require('../Model/blogModel');
const User = require('../Model/userModel');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const RefreshToken = require('../Model/refreshToken');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require("dotenv").config();

const registring_user = async (req, res) => {
    const { username, email, password } = req.body;
    try {
        // Check if the email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "Email already exists" });
        }

        // Create a new user
        const newUser = new User({ username: username, email: email, password: password });

        await newUser.save();
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        console.log(error.message);

        res.status(500).json({ error: "Internal server error to register a user" });
    }

}

const user_login = async (req, res) => {
    const { email, password } = req.body;
    try {
        // // Check if the email exists
        // const user = await User.findOne({ email });
        // if (!user) {
        //     return res.status(401).json({ error: "This user not found" });
        // }

        // // Compare passwords
        // const passwordMatch = await bcrypt.compare(password, user.password);
        // if (!passwordMatch) {
        //     return res.status(401).json({ error: "Invalid credentials" });
        // }

        // // Generate JWT token
        // const token = jwt.sign({ user }, process.env.SECRET_KEY, { expiresIn: '1h' });

        // // send JWT to the client
        // res.status(200).json({ token: token });

        //  verify user credentials 
        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password,user.password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        await RefreshToken.create({
            token: refreshToken,
            userId: user._id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        });

        res.json({ accessToken, refreshToken });
    } catch (error) {
        console.log(error);

        res.status(500).json({ error: "Internal server error to login user" });
    }
}


const creat_post = async (req, res) => {
    try {
        const { title, content, author } = req.body;

        if (!title || !content || !author) {
            res.status(400).json("Enter post detail correctly");
        }
        const blog_post = new Blog({ title, content, author });
        await blog_post.save();
        res.status(201).json({ message: "Post created successfully", blog_post });

    } catch (error) {
        res.status(401).json("Error to create new post : ", error)
    }

}

const all_posts = async (req, res) => {
    try {
        const allPosts = await Blog.find({});
        if (!allPosts) res.status(400).json("There is no post");
        res.status(200).json(allPosts);
    } catch (error) {
        res.status(401).json("Error to get all posts : ", error)
    }
}

const get_one_post = async (req, res) => {
    try {
        const id = req.params.id;
        const newPost = await Blog.findById(id);
        if (!newPost) res.status(400).json("There is no post");
        res.status(200).json(newPost);
    } catch (error) {
        res.status(401).json("Error to get a post : ", error);
    }
}

const update_post = async (req, res) => {
    try {
        const { title, content, author } = req.body;
        const id = req.params.id;
        const updatePost = await Blog.findByIdAndUpdate(id, { title, content, author }, { new: true });
        if (!updatePost) {
            res.status(400).json("Not any update post");
        }
        res.status(201).json(updatePost);

    } catch (error) {
        res.status(401).json("Error to update post : ", error);
    }
}

const delete_post = async (req, res) => {
    try {
        const id = req.params.id;
        const deletePost = await Blog.findByIdAndDelete(id);
        res.status(200).json(deletePost);
    } catch (error) {
        res.status(401).json("Error to delete a post : ", error)
    }
}

const refresh_Access_Token = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: 'No token' });

    const storedToken = await RefreshToken.findOne({ token: refreshToken });
    if (!storedToken) return res.status(403).json({ message: 'Invalid token' });

    try {
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

        const accessToken = jwt.sign(
            { userId: decoded.userId },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: process.env.ACCESS_TOKEN_EXPIRES }
        );

        res.json({ accessToken });
    } catch (err) {
        return res.status(403).json({ message: 'Token expired or invalid' });
    }
}

const user_logout = async (req, res) => {
    const { refreshToken } = req.body;
    await RefreshToken.findOneAndDelete({ token: refreshToken });
    res.sendStatus(204);
};


module.exports =
{
    registring_user,
    user_login,
    creat_post,
    all_posts,
    get_one_post,
    update_post,
    delete_post,
    refresh_Access_Token,
    user_logout
}