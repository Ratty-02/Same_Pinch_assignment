# Same Pinch

### A Multiplayer Game for Workplace Fun & Team Bonding

Same Pinch is a browser-based multiplayer game developed as part of the **Tech Intern assignment at Sowaka**.

The idea behind the project is to create an engaging, accessible gaming experience that colleagues can enjoy together during office breaks, team activities, and workplace events.

Players can access the game directly through their browsers using their phones or desktops, without downloading or installing any application.

## Live Demo

**Play the Game:** https://same-pinch.onrender.com

**Source Code:** https://github.com/Ratty-02/Same_Pinch_assignment

## How to Play

1. Open the Same Pinch live game link on your phone.
2. One player creates a new game room.
3. Once the room is created, a unique room code is generated.
4. Share the room code with other players.
5. Other players open the same game link on their own phones and enter the room code to join.
6. Once everyone has joined, the game can begin.
7. Play together and enjoy the competition!

## Project Objective

The objective was to build a multiplayer game that:

- Allows colleagues to participate using their individual phones.
- Provides an accessible browser-based gaming experience.
- Supports multiplayer interactions.
- Can be enjoyed by small groups as well as larger workplace gatherings.
- Creates an opportunity for friendly competition and team bonding.

## Key Features

- Browser-Based: No application installation required.
- Mobile-Friendly: Accessible through mobile browsers.
- Multiplayer Experience: Multiple players can participate.
- Cross-Device Accessibility: Play using phones or desktops.
- Interactive Gameplay: Designed to make workplace breaks more engaging.
- Easy Accessibility: Players can access the game through a shared link.

## Tech Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| Uvicorn | Application server |
| JavaScript | Frontend interactions and game functionality |
| HTML | Page structure |
| CSS | Styling and responsive interface |
| Render | Application deployment |
| GitHub | Source code management |

## Project Structure

```text
Same-Pinch/
│
├── static/
│   ├── app.js
│   ├── index.html
│   ├── scene.js
│   ├── sfx.js
│   ├── style.css
│   └── ui.js
│
├── game.py
├── main.py
├── README.md
├── requirements.txt
└── .gitignore
```

## Running Locally

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to the project directory

```bash
cd Same-Pinch
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

### 4. Activate the virtual environment

Windows:

```bash
venv\Scripts\activate
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Start the application

```bash
uvicorn main:app --reload
```

### 7. Open in your browser

```text
http://127.0.0.1:8000
```

## Deployment

The application is deployed using Render and connected to its GitHub repository.

The deployment makes the game accessible through a public URL, allowing players to join without running the application locally.

## Design and Technical Choices

The project was built with accessibility and ease of participation in mind.

Some of the key decisions were:

- Choosing a browser-based experience to eliminate installation requirements.
- Supporting mobile devices so colleagues can participate using their own phones.
- Separating frontend assets and backend logic to keep the project organized.
- Using Python for backend functionality and JavaScript for interactive gameplay.
- Deploying through Render to make the application publicly accessible.

## Assignment Context

This project was developed in response to the **Sowaka Tech Intern Multiplayer Game Assignment**.

The goal was to create a game that colleagues could enjoy together during workplace breaks or team events.

The focus was on accessibility, multiplayer participation, usability, and creating an enjoyable shared experience.

---

**Built for the Sowaka Tech Intern Assignment.**
