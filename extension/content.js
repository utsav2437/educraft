const button = document.createElement("button");

button.innerText = "Generate Quiz";
button.style.position = "fixed";
button.style.top = "100px";
button.style.right = "20px";
button.style.zIndex = "9999";
button.style.padding = "10px";
button.style.background = "red";
button.style.color = "white";

document.body.appendChild(button);

button.onclick = async () => {
  const url = window.location.href;

  const res = await fetch("http://localhost:8000/transcript", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ url })
  });

  const data = await res.json();

  alert("Transcript extracted! Now go to app to generate quiz 🚀");
};
