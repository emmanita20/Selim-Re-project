const menuBtn = document.getElementById("menuBtn");
const sidebar = document.querySelector(".sidebar");


if (menuBtn) {

    menuBtn.addEventListener("click", function (e) {

        e.stopPropagation();

        sidebar.classList.toggle("show");

    });

}


document.addEventListener("click", function (e) {

    if (window.innerWidth <= 991) {

        if (
            sidebar.classList.contains("show") &&
            !sidebar.contains(e.target) &&
            e.target !== menuBtn
        ) {

            sidebar.classList.remove("show");

        }

    }

});




/* =========================
   NEW BUTTON DROPDOWN
========================= */


const newBtn = document.getElementById("newBtn");
const dropdownMenu = document.getElementById("dropdownMenu");


if(newBtn){

    newBtn.addEventListener("click", function(e){

        e.stopPropagation();

        dropdownMenu.classList.toggle("show");

    });

}



document.addEventListener("click", function(e){

    if(!e.target.closest(".new-dropdown")){

        if(dropdownMenu){

            dropdownMenu.classList.remove("show");

        }

    }

});





/* =========================
   CURRENT USER
========================= */


const currentUser =
JSON.parse(localStorage.getItem("currentUser")) || {};



const username =
document.getElementById("username");



if(username && currentUser.email){

    username.textContent =
    currentUser.email.split("@")[0];

}




/* =========================
   PROFILE IMAGE
========================= */


const navProfileImage =
document.getElementById("navProfileImage");


const profile =
JSON.parse(localStorage.getItem("profile")) || {};



if(navProfileImage){


    if(profile.image){

        navProfileImage.src = profile.image;

    }

    else{

        navProfileImage.src = "media/me.png";

    }


    navProfileImage.alt = "Profile Image";

}





/* =========================
   LOAD FILES
========================= */


let files =
JSON.parse(localStorage.getItem("files")) || [];







/* =========================
   ACTION MENU
========================= */


function toggleMenu(index){


    document.querySelectorAll(".menu-card")
    .forEach(menu=>{


        if(menu.id !== `menu-${index}`){

            menu.classList.remove("show");

        }


    });



    const menu =
    document.getElementById(`menu-${index}`);



    if(menu){

        menu.classList.toggle("show");

    }


}





/* =========================
   DISPLAY FILES
========================= */


function displayFiles(data = files){


    const table =
    document.getElementById("fileTable");



    if(!table) return;



    table.innerHTML = "";



    if(data.length === 0){


        table.innerHTML = `

        <tr>

        <td colspan="4" style="text-align:center">

        No files available

        </td>

        </tr>

        `;


        updateCounters();

        return;


    }




    data.forEach(file=>{


        const index =
        files.indexOf(file);



        table.innerHTML += `

        <tr>


            <td>

            ${
                file.category === "Folder"

                ?

                '<i class="fa-regular fa-folder"></i>'

                :

                '<i class="fa-regular fa-file"></i>'

            }

            ${file.name}

            </td>



            <td>

            ${file.category}

            </td>



            <td>

            ${file.size || "--"}

            </td>



            <td>


            <div class="action-menu">


            <button

            class="action-btn"

            onclick="toggleMenu(${index}); event.stopPropagation();">

            <i class="fa-solid fa-ellipsis-vertical"></i>

            </button>




            <div class="menu-card" id="menu-${index}">



            <button onclick="openFile(${index})">

            <i class="fa-regular fa-eye"></i>

            View

            </button>



            <button onclick="downloadFile(${index})">

            <i class="fa-solid fa-download"></i>

            Download

            </button>



            <button onclick="shareFile(${index})">

            <i class="fa-solid fa-share-nodes"></i>

            Share

            </button>



            <button onclick="trashFile(${index})">

            <i class="fa-regular fa-trash-can"></i>

            Trash

            </button>



            </div>



            </div>



            </td>



        </tr>

        `;



    });



    updateCounters();


}






/* =========================
   UPDATE COUNTERS
========================= */


function updateCounters(){


    const folderCount =
    files.filter(file=>file.category==="Folder").length;



    const fileCount =
    files.length - folderCount;




    const totalFiles =
    document.getElementById("totalFiles");

    const totalFolder =
    document.getElementById("totalFolder");

    const totalDocument =
    document.getElementById("totalDocument");



    if(totalFiles){

        totalFiles.textContent =
        files.length;

    }



    if(totalFolder){

        totalFolder.textContent =
        folderCount;

    }



    if(totalDocument){

        totalDocument.textContent =
        fileCount;

    }


}






/* =========================
   CLOSE ACTION MENU
========================= */


document.addEventListener("click",function(e){


    if(!e.target.closest(".action-menu")){


        document.querySelectorAll(".menu-card")

        .forEach(menu=>{

            menu.classList.remove("show");

        });


    }


});





/* INITIAL LOAD */


displayFiles();

/* =========================
   FILE INPUT
========================= */


const fileInput =
document.getElementById("fileInput");





/* =========================
   UPLOAD FILE
========================= */


const uploadBtn =
document.getElementById("uploadBtn");


if(uploadBtn){

    uploadBtn.addEventListener("click",()=>{


        fileInput.accept="*/*";

        fileInput.click();


    });

}






/* =========================
   UPLOAD IMAGE
========================= */


const imageBtn =
document.getElementById("imageBtn");



if(imageBtn){

    imageBtn.addEventListener("click",()=>{


        fileInput.accept="image/*";

        fileInput.click();


    });


}





/* =========================
   UPLOAD VIDEO
========================= */


const videoBtn =
document.getElementById("videoBtn");



if(videoBtn){

    videoBtn.addEventListener("click",()=>{


        fileInput.accept="video/*";

        fileInput.click();


    });


}





/* =========================
   HANDLE UPLOAD
========================= */


if(fileInput){


fileInput.addEventListener("change",function(e){


const selectedFile =
e.target.files[0];



if(!selectedFile) return;



const reader =
new FileReader();




reader.onload=function(){



let category="Document";



if(selectedFile.type.includes("image")){

    category="Image";

}

else if(selectedFile.type.includes("video")){

    category="Video";

}

else if(selectedFile.type.includes("audio")){

    category="Audio";

}

else if(selectedFile.type.includes("pdf")){

    category="PDF";

}





const newFile={


name:selectedFile.name,


size:
(selectedFile.size/1024/1024).toFixed(2)+" MB",



category:category,



type:selectedFile.type,



date:
new Date().toLocaleDateString(),



data:reader.result



};





files.unshift(newFile);



localStorage.setItem(
"files",
JSON.stringify(files)
);



displayFiles();



dropdownMenu.classList.remove("show");



fileInput.value="";



};




reader.readAsDataURL(selectedFile);



});


}








/* =========================
   CREATE NEW FOLDER
========================= */


const folderBtn =
document.getElementById("folderBtn");



if(folderBtn){


folderBtn.addEventListener("click",function(){



const folderName =
prompt("Enter Folder Name");



if(!folderName) return;





const folder={


name:folderName,


category:"Folder",


size:"--",


type:"folder",


date:
new Date().toLocaleDateString()



};




files.unshift(folder);



localStorage.setItem(
"files",
JSON.stringify(files)
);



displayFiles();



dropdownMenu.classList.remove("show");



});

}








/* =========================
   SEARCH FILES
========================= */


const search =
document.getElementById("search");



if(search){


search.addEventListener("keyup",function(){



const value =
this.value.toLowerCase();



const filtered =
files.filter(file=>{


return (

file.name.toLowerCase().includes(value)

||

file.category.toLowerCase().includes(value)


);



});



displayFiles(filtered);



});


}








/* =========================
   VIEW FILE
========================= */


function openFile(index){



const file =
files[index];



if(!file){

alert("File not found");

return;

}




if(file.category==="Folder"){


alert("This is a folder");

return;


}




if(!file.data){


alert("Cannot open this file");

return;


}





const win =
window.open();



win.document.write(`

<title>${file.name}</title>


<iframe

src="${file.data}"

style="width:100%;height:100vh;border:none">

</iframe>


`);





}









/* =========================
   DOWNLOAD FILE
========================= */


function downloadFile(index){



const file =
files[index];



if(!file || !file.data){


alert("Download unavailable");

return;


}




const link =
document.createElement("a");



link.href=file.data;



link.download=file.name;



document.body.appendChild(link);



link.click();



document.body.removeChild(link);



}








/* =========================
   SHARE FILE
========================= */


function shareFile(index){



const file =
files[index];



if(!file){

alert("File not found");

return;

}




let sharedFiles =
JSON.parse(localStorage.getItem("sharedFiles")) || [];





const exist =
sharedFiles.some(item=>

item.name===file.name

);



if(exist){


alert("File already shared");

return;


}




sharedFiles.unshift({

...file,

sharedDate:
new Date().toLocaleString(),

sharedBy:
currentUser.email || "Unknown"


});





localStorage.setItem(

"sharedFiles",

JSON.stringify(sharedFiles)

);



alert("File shared successfully");



}








/* =========================
   MOVE TO TRASH
========================= */


function trashFile(index){



const file =
files[index];



if(!file) return;




let trash =
JSON.parse(localStorage.getItem("trash")) || [];





trash.unshift({

...file,

deletedDate:
new Date().toLocaleString()

});





files.splice(index,1);





localStorage.setItem(

"files",

JSON.stringify(files)

);





localStorage.setItem(

"trash",

JSON.stringify(trash)

);





displayFiles();



}








/* =========================
   LOGOUT
========================= */


const logoutBtn =
document.getElementById("logoutBtn");



if(logoutBtn){


logoutBtn.addEventListener("click",function(){



if(confirm("Are you sure you want to logout?")){



localStorage.removeItem("currentUser");



window.location.href="login.html";



}



});


}








/* =========================
   PROFILE PAGE
========================= */


const userProfile =
document.getElementById("userProfile");



if(userProfile){


userProfile.addEventListener("click",()=>{


window.location.href="profile.html";


});


}








/* =========================
   SAVE FILES FUNCTION
========================= */


function saveFiles(){


localStorage.setItem(

"files",

JSON.stringify(files)

);


}







/* =========================
   REFRESH PAGE
========================= */


function reloadDashboard(){


saveFiles();


displayFiles();


}






window.addEventListener("load",()=>{


displayFiles();


});