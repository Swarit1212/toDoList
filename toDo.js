
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs,updateDoc,deleteDoc,doc,serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyB7xuBVqe5GOa4px4i1VUj86fx22kVRkdg",
  authDomain: "todolist-1f9da.firebaseapp.com",
  projectId: "todolist-1f9da",
  storageBucket: "todolist-1f9da.firebasestorage.app",
  messagingSenderId: "223077351796",
  appId: "1:223077351796:web:92bb7aff0bf9c70812ec21",
  measurementId: "G-ZG1LKWYYK1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db=getFirestore(app);
let taskBox=document.querySelector("#taskBox");
loadtasks(false);
//export const db=getFirestore(app);

//Making the taskCard to append dynamically later.
let add=document.querySelector("#addTask");
let taskCard=document.createElement('div')
taskCard.innerHTML=`<div class=" taskCard flex h-18 w-[36rem] bg-[#1F2937] rounded-md border-b-1 border-gray-300">
                <input type="checkbox" name=taskCheckBox id="taskCheckBox" class="size-7 rounded-sm ml-6 mt-6">
                <div id="taskInfo" class="  flex flex-col items-center justify-center ml-6">
                    <div id="taskName" class="text-white mt-4 mr-10">
                        

                    </div>
                    <div id="taskDueDate" class="text-red-700 w-40 text-sm ml-6">
                        <i class="fa-solid fa-calendar pr-3"></i>time

                    </div>
                    

                </div>
                <button  class="ml-72 mt-5 mr-8 cursor-pointer deleteIcon">
                    <i class="fa-solid fa-trash-can text-red-700"></i>
                </button>
            </div>`;    
let taskCount=0;
//loadTask
async function loadtasks(status)
{
    taskBox.innerHTML="";
    const querySnapshot=await(getDocs(collection(db,"tasks")));
    querySnapshot.forEach((doc)=>
    {
        const task=doc.data();
        if(task.isCompleted===status)
        {
            const newCard=createTaskCard(doc.id,task);
            taskBox.appendChild(newCard);
        }
    });
}
//Making the Add task option functional
add.addEventListener("click",async()=>
    {
        let inputTask=document.querySelector("#addTasksName");
        let inputDateTime=document.querySelector("#datetime");
        let task=inputTask.value.trim();
        if(task==="")
        {
            alert("Please Enter the Task to Proceed");
            return;
        }
        inputTask.value="";
        let taskDueDate=inputDateTime.value.trim();
        if(taskDueDate==="")
        {
            alert("Please Enter the Due Date of the Task");
            return;
        }
        await addDoc(collection(db, "tasks"), {
            taskName: task,
            taskDueDate: taskDueDate,
            isCompleted: false,
            createdAt: serverTimestamp()
        });
        loadtasks(status);
    });

    function createTaskCard(id,task)
    {
        let newTaskCard=taskCard.cloneNode(true);
        newTaskCard.querySelector("#taskName").innerText=`Task: ${task.taskName}`;
        newTaskCard.querySelector("#taskDueDate").innerText=`Due:${task.taskDueDate}`;
        taskCount++;
        newTaskCard.querySelector(".taskCard").dataset.id = id;
        const newCheckBox=newTaskCard.querySelector("#taskCheckBox");
        newCheckBox.checked = task.isCompleted; // ✅ auto-check if completed
        attachEvent(newCheckBox,id);
        return newTaskCard;
    }
//making the line through feature upon checkbox .    
let attachEvent=(taskCheckBox,id)=>
{
    taskCheckBox.addEventListener("change",async function (e) {
        if (taskCheckBox.checked) {
            let parent=this.closest(".taskCard");
            let taskName=parent.querySelector("#taskName");
            taskName.classList.add("line-through");
            await updateDoc(doc(db, "tasks", id), { isCompleted: e.target.checked });
        
        } else {
            let parent=this.closest(".taskCard");
            let taskName=parent.querySelector("#taskName");
            taskName.classList.remove("line-through");
            await updateDoc(doc(db, "tasks", id), { isCompleted: (e.target.checked) });
            
        }
    });
}
//making the time and date picker
const fp=flatpickr("#datetime", {
  enableTime: true,
  dateFormat: "M j, h:i K",       // Backend/storage format
  altInput: true,
  altFormat: "M j, h:i K",       // Display: Aug 12, 8:24 PM
  time_24hr: false,
  clickOpens: false
});
document.getElementById("addDateButton").addEventListener("click", function () {
    if (fp && typeof fp.open === "function") {
        fp.open(); // Open the date picker
    } else {
        console.error("Flatpickr instance not initialized correctly.");
    }
});

taskBox.addEventListener("click", async(event) => {
    // Check if the clicked element or its parent is a delete button
    const deleteBtn = event.target.closest(".deleteIcon");
    if (deleteBtn) {
        const card = deleteBtn.closest(".taskCard");
        const id = card.dataset.id;
        if (!id) {
        console.error("Missing document ID");
        return;
}
        await deleteDoc(doc(db, "tasks", id));
        loadtasks(status);
        if (card) {
            card.remove();
            taskCount--;
        }
    }
});


let status=true;
let activeButton=document.querySelector("#active");
let completedButton=document.querySelector("#completed");
activeButton.addEventListener("click",()=>
{
    setActiveButton("active");
    loadtasks(false); // Only active tasks
    status=false;
});

completedButton.addEventListener("click", () => {
    setActiveButton("completed");
    loadtasks(true); // Only completed tasks
    status=true;
});

function setActiveButton(activeId) {


    if (activeId === "active") {
        activeButton.classList.add("bg-[#2563EB]");
        activeButton.classList.remove("bg-[#374151]");
        completedButton.classList.add("bg-[#374151]");
        completedButton.classList.remove("bg-[#2563EB]");
    } else {
        completedButton.classList.add("bg-[#2563EB]");
        completedButton.classList.remove("bg-[#374151]");
        activeButton.classList.add("bg-[#374151]");
        activeButton.classList.remove("bg-[#2563EB]");
    }
}