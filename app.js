const express = require("express");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.json());

let messages = [];

async function loadMessages() {
  try {
    const data = fs.readFileSync("messages.json", "utf-8");
    messages = JSON.parse(data);
  } catch {
    messages = [];
  }
}

loadMessages();

function caesarShift(text, shift, mode) {
  if (mode === "decrypt") shift = -shift;

  let result = "";

  for (let char of text) {
    if (char >= "a" && char <= "z") {
      let code = char.charCodeAt(0) - 97;
      let shifted = (code + shift + 26) % 26;
      result += String.fromCharCode(shifted + 97);
    } else {
      result += char;
    }
  }

  return result;
}

app.get("/messages", (req, res) => {
  const { title, shift } = req.query;

  if (!title) {
    if (shift !== undefined) {
      const s = Number(shift);
      if (!Number.isInteger(s)) {
        return res.json({ error: "Shift must be a valid integer." });
      }

      return res.json(
        messages.map((m) => ({
          title: m.title,
          message: caesarShift(m.message, s, "decrypt"),
        })),
      );
    }

    return res.json(messages);
  }

  const found = messages.find((m) => m.title === title);

  if (!found) {
    return res.json({ error: "No message found for that title." });
  }

  res.json(found);
});

app.post("/messages", async (req, res) => {
  const { title, message, shift } = req.body;

  if (
    typeof title !== "string" ||
    typeof message !== "string" ||
    !Number.isInteger(shift) ||
    !title.trim() ||
    !message.trim()
  ) {
    return res.json({
      success: false,
      error: "title, message, and shift are required.",
    });
  }

  messages.push({
    title,
    message: caesarShift(message, shift, "encrypt"),
  });

  fs.writeFileSync("messages.json", JSON.stringify(messages, null, 2));

  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
