const express = require("express");
const readline = require("readline");
const { loadTasks, loadUsers, saveTasks, saveUsers } = require("./bouns");

function addUserFromTerminal(rl) {
  console.log("\n=== Add New User ===");

  rl.question("Username: ", (username) => {
    rl.question("Email: ", (email) => {
      rl.question("Password: ", (password) => {
        if (!username || !email || !password) {
          console.log("All fields are required!");
          return;
        }

        const existingUser = users.find(
          (user) => user.username === username || user.email === email
        );

        if (existingUser) {
          console.log("Username or email already exists!");
          return;
        }

        const newUser = { username, email, password };
        users.push(newUser);
        saveUsers(users, "data/users.json");

        console.log("User added successfully!");
        console.log("New user:", {
          username: newUser.username,
          email: newUser.email,
        });
        showMainMenu();
      });
    });
  });
}

function addTaskFromTerminal(rl) {
  console.log("\n=== Add New Task ===");

  rl.question("Title: ", (title) => {
    rl.question("Description: ", (description) => {
      rl.question("Priority (high/medium/low): ", (priority) => {
        if (!title || !description || !priority) {
          console.log("All fields are required!");
          return;
        }

        const validPriorities = ["high", "medium", "low"];
        if (!validPriorities.includes(priority.toLowerCase())) {
          console.log("Priority must be high, medium, or low!");
          return;
        }

        const newTask = {
          title,
          description,
          priority: priority.toLowerCase(),
        };
        tasks.push(newTask);
        saveTasks(tasks, "data/tasks.json");

        console.log("Task added successfully!");
        console.log("New task:", newTask);
        showMainMenu();
      });
    });
  });
}

function loginUserFromTerminal(rl) {
  console.log("\n=== Login User ===");

  rl.question("Username or Email: ", (usernameOrEmail) => {
    rl.question("Password: ", (password) => {
      if (!usernameOrEmail || !password) {
        console.log("Username/Email and password are required!");
        showMainMenu();
        return;
      }

      const user = users.find(
        (u) =>
          (u.username === usernameOrEmail || u.email === usernameOrEmail) &&
          u.password === password
      );

      if (!user) {
        console.log("Invalid credentials!");
        showMainMenu();
        return;
      }

      console.log("Login successful!");
      console.log("Welcome back, " + user.username + "!");
      console.log("User details:", {
        username: user.username,
        email: user.email,
      });
      showMainMenu();
    });
  });
}

const app = express();
const PORT = 6060;

const tasks = [];
const users = [];

loadTasks(tasks, "data/tasks.json");
loadUsers(users, "data/users.json");

app.use(express.json());

app.get("/api/tasks", (req, res) => {
  res.json({
    success: true,
    data: tasks,
    count: tasks.length,
  });
});

app.get("/api/tasks/search", (req, res) => {
  const { keyword } = req.query;

  if (!keyword) {
    return res.json({
      success: false,
      message: "Keyword is required",
    });
  }

  const filteredTasks = tasks.filter((task) => {
    const lowerKeyword = keyword.toLowerCase();
    const matches =
      task.title.toLowerCase().includes(lowerKeyword) ||
      task.description.toLowerCase().includes(lowerKeyword);
    return matches;
  });

  res.json({
    success: true,
    data: filteredTasks,
    count: filteredTasks.length,
    keyword: keyword,
  });
});

app.post("/api/tasks", (req, res) => {
  const { title, description, priority } = req.body;

  if (!title || !description || !priority) {
    return res.json({
      success: false,
      message: "Title, description, and priority are required",
    });
  }

  // Validate priority
  const validPriorities = ["high", "medium", "low"];
  if (!validPriorities.includes(priority)) {
    return res.json({
      success: false,
      message: "Priority high- medium - low",
    });
  }

  // Create new task
  const newTask = {
    title,
    description,
    priority,
  };

  tasks.push(newTask);

  saveTasks(tasks, "data/tasks.json");

  res.json({
    success: true,
    message: "task created successfully",
    data: newTask,
  });
});

app.get("/profile", (req, res) => {
  // we get query string from req and search user in users array
  const { username, email } = req.query;

  if (!username && !email) {
    return res.json({
      success: false,
      message: "Username or email is required",
    });
  }

  let foundUser;
  if (username) {
    foundUser = users.find((user) => user.username === username);
  } else if (email) {
    foundUser = users.find((user) => user.email === email);
  }

  if (!foundUser) {
    return res.json({
      success: false,
      message: "User not found",
    });
  }

  // Don't send password in response
  const { password, ...userProfile } = foundUser;

  res.json({
    success: true,
    data: userProfile,
  });
});

app.post("/register", (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.json({
      success: false,
      message: "Username, email, and password are required",
    });
  }

  const existingUser = users.find(
    (user) => user.username === username || user.email === email
  );

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "Username or email already exists",
    });
  }

  const newUser = {
    username,
    email,
    password,
  };

  users.push(newUser);

  saveUsers(users, "data/users.json");

  res.json({
    success: true,
    message: "register successfully",
    data: {
      username: newUser.username,
      email: newUser.email,
    },
  });
});

app.post("/login", (req, res) => {
  const { usernameOrEmail, password } = req.body;

  if (!usernameOrEmail || !password) {
    return res.json({
      success: false,
      message: "Username or email and password",
    });
  }

  // Find user by username or email
  const user = users.find(
    (u) =>
      (u.username === usernameOrEmail || u.email === usernameOrEmail) &&
      u.password === password
  );

  if (!user) {
    return res.json({
      success: false,
      message: "invalid",
    });
  }

  res.json({
    success: true,
    message: "login successful",
    data: {
      username: user.username,
      email: user.email,
    },
  });
});

app.listen(PORT, () => {
  console.log(`Server = ${PORT}`);
  console.log("Omar Rady -- 36");

  // Create readline interface
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  // Main menu interface
  showMainMenu();

  rl.on("line", (input) => {
    const choice = input.trim();

    switch (choice) {
      case "1":
        addUserFromTerminal(rl);
        break;
      case "2":
        addTaskFromTerminal(rl);
        break;
      case "3":
        console.log("\n=== All Users ===");
        if (users.length === 0) {
          console.log("No users found.");
        } else {
          users.forEach((user, index) => {
            console.log(
              `${index + 1}. Username: ${user.username}, Email: ${user.email}`
            );
          });
        }
        showMainMenu();
        break;
      case "4":
        console.log("\n=== All Tasks ===");
        if (tasks.length === 0) {
          console.log("No tasks found.");
        } else {
          tasks.forEach((task, index) => {
            console.log(
              `${index + 1}. Title: ${task.title}, Priority: ${task.priority}`
            );
            console.log(`   Description: ${task.description}`);
          });
        }
        showMainMenu();
        break;
      case "5":
        loginUserFromTerminal(rl);
        break;
      case "6":
        console.log("\n=== Data Files Status ===");
        console.log(`Users file: data/users.json (${users.length} users)`);
        console.log(`Tasks file: data/tasks.json (${tasks.length} tasks)`);
        showMainMenu();
        break;
      case "0":
        console.log("Goodbye!");
        rl.close();
        process.exit(0);
        break;
      default:
        console.log("Invalid choice. Please select a valid option.");
        showMainMenu();
    }
  });

  function showMainMenu() {
    console.log("\n" + "=================================================");
    console.log(" TASK MANAGER MENU ");
    console.log("=================================================");
    console.log("1.Add New User");
    console.log("2.Add New Task");
    console.log("3.View All Users");
    console.log("4.View All Tasks");
    console.log("5.Login User");
    console.log("6.Data Files Status");
    console.log("0.Exit");
    console.log("=================================================");
    console.log("Enter your choice (0-6): ");
  }

  rl.setPrompt("> ");
  rl.prompt();
});
