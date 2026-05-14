if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").then(() => {
    console.log("Service Worker Registered");
  });
}
let dbPromise = idb.open("TodoDB", 1, (upgradeDB) => {
  if (!upgradeDB.objectStoreNames.contains("tasks")) {
    upgradeDB.createObjectStore("tasks", { keyPath: "id" });
  }
});
if (Notification.permission !== "granted") {
  Notification.requestPermission();
}
document.getElementById("addBtn").onclick = async function () {
  let title = document.getElementById("title").value;
  let hours = document.getElementById("hours").value;
  let minutes = document.getElementById("minutes").value;
  let day = document.getElementById("day").value;
  let month = document.getElementById("month").value;
  let year = document.getElementById("year").value;
  if (
    !title ||
    hours === "" ||
    minutes === "" ||
    day === "" ||
    month === "" ||
    year === ""
  ) {
    alert("Please fill all fields");
    return;
  }
  let taskDate = new Date(year, month - 1, day, hours, minutes);
  let task = {
    id: Date.now(),
    title: title,
    date: taskDate.toISOString(),
    notified: false,
  };
  let db = await dbPromise;
  let tx = db.transaction("tasks", "readwrite");
  let store = tx.objectStore("tasks");
  await store.add(task);
  await tx.complete;
  renderTask(task);
  document.getElementById("title").value = "";
  document.getElementById("hours").value = "";
  document.getElementById("minutes").value = "";
  document.getElementById("day").value = "";
  document.getElementById("month").value = "";
  document.getElementById("year").value = "";
};
function renderTask(task) {
  let li = document.createElement("li");
  li.id = task.id;
  li.innerHTML = ` <div> <strong>${task.title}</strong> <br> <br> ${new Date(task.date).toLocaleString()} </div> <button class="deleteBtn"> Delete </button> `;
  li.querySelector(".deleteBtn").onclick = async function () {
    li.classList.add("deleted");
    let db = await dbPromise;
    let tx = db.transaction("tasks", "readwrite");
    tx.objectStore("tasks").delete(task.id);
    await tx.complete;
  };
  document.getElementById("taskList").appendChild(li);
}
async function loadTasks() {
  let db = await dbPromise;
  let tx = db.transaction("tasks", "readonly");
  let store = tx.objectStore("tasks");
  let tasks = await store.getAll();
  tasks.forEach((task) => {
    renderTask(task);
  });
}
loadTasks();
async function checkNotifications() {
  let db = await dbPromise;
  let tx = db.transaction("tasks", "readwrite");
  let store = tx.objectStore("tasks");
  let tasks = await store.getAll();
  let now = new Date();
  tasks.forEach(async (task) => {
    let taskTime = new Date(task.date);
    if (now >= taskTime && !task.notified) {
      navigator.serviceWorker.controller.postMessage({
        type: "show_notification",
        title: task.title,
      });
      task.notified = true;
      await store.put(task);
    }
  });
}

setInterval(checkNotifications, 1000);
