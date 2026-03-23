# Lost and Found Management System
### MERN Stack Project

A full-stack web application to manage lost and found items at an institution. Built with MongoDB, Express.js, React, and Node.js.

### Install Dependencies
```
# From root directory
cd backend && npm install
cd ../frontend && npm install
```

### Run the Application

**Terminal 1 - Backend (port 5000):**
```
cd backend
npm start
```

**Terminal 2 - Frontend (port 3000):**
```
cd frontend
npm start
```

Open your browser at **http://localhost:3000**

---

## Creating an Admin Account

By default, all registered users are assigned the `user` role.

To create an admin, register normally, then update the role in MongoDB Atlas:
1. Go to your Atlas cluster → Collections → `users`
2. Find your user and click "Edit"
3. Change `"role": "user"` to `"role": "admin"`
4. Save — then log out and back in

### User Features
- Register and login with JWT authentication
- Password hashing with bcrypt
- Report lost or found items with image upload
- Personal dashboard showing your items
- Delete your own reported items
- Search items by title
- Filter by category and status

### Admin Features
- View statistics (total users, lost, found, claimed)
- View and manage all items
- Delete any inappropriate item
- View and manage all registered users

---
