// Global
let currentUser = null;
const API_URL = "http://localhost:4000/api";

async function init(){
    
    const token = localStorage.getItem("token");
    const user = await checkLogin(token);     
   // alert(user);          
    if(user){
        document.getElementById("dropdownBtn").textContent = user;
        document.getElementById("loginBtn").style.display = "none";
        document.getElementById("registerBtn").style.display = "none";
        document.getElementById("userDropdown").classList.remove("hidden");
    }  
} 
init();                            
// Check if user is logged in
async function checkLogin(token) {
    if (!token) return null;

    try {
        const res = await axios.get(`${API_URL}/auth/me`, {
            headers: { Authorization: token }
        });

        return res.data?.data?.name || null;

    } catch (err) {
        localStorage.removeItem("token");
        return null;
    }
}

// Login user (used in login page)
async function loginUser(email, password){
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    localStorage.setItem("token", res.data.token);
    currentUser = res.data.user;
    return currentUser;
}

// Register user
async function registerUser(name,email,password){
    const role="USER";
    await axios.post(`${API_URL}/auth/register`, {name,email,password,role});
}

// Fetch profile
async function fetchProfile(){
    const token = localStorage.getItem("token");
    const res = await axios.get(`${API_URL}/users/profile`,{
        headers:{Authorization:token}
    });
    return res.data;
}

// Fetch charities
async function fetchCharities(){
    const res = await axios.get(`${API_URL}/charities`);
    return res.data.charities;
}



// Register charity
async function registerCharity(name, mission, goals, projects){
    const token = localStorage.getItem("token");
    await axios.post(`${API_URL}/charities/register`, {name, mission, goals, projects},{
        headers:{Authorization:token}
    });
}
/* ================= DROPDOWN ================= */
const dropdownBtn = document.getElementById("dropdownBtn");
const dropdownContent = document.querySelector(".user-dropdown-content");

dropdownBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdownContent.classList.toggle("show");
});

document.addEventListener("click", () => {
    dropdownContent.classList.remove("show");
});
document.getElementById("logoutBtn")?.addEventListener("click", function (e) {
    e.preventDefault();

    // Token & user data clear
    localStorage.removeItem("token");
   
    // Redirect to login
    window.location.href = "login.html";
});
