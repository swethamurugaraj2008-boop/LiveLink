
// LifeLink - Donor Registration System

const donorForm = document.getElementById("donorForm");

donorForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Get form values
    const name = document.getElementById("donorName").value.trim();
    const age = Number(document.getElementById("donorAge").value);
    const bloodGroup = document.getElementById("bloodGroup").value;
    const district = document.getElementById("donorDistrict").value.trim();
    const city = document.getElementById("donorCity").value.trim();
    const phone = document.getElementById("donorPhone").value.trim();

    // Age validation
    if (age < 18 || age > 65) {
        alert("Please enter an age between 18 and 65.");
        return;
    }

    // Phone validation
    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit phone number.");
        return;
    }

    // Get existing donors
    let donors = JSON.parse(
        localStorage.getItem("lifelinkDonors")
    ) || [];

    // Duplicate check
    const duplicate = donors.some(
        donor => donor.phone === phone
    );

    if (duplicate) {
        alert("This phone number is already registered!");
        return;
    }

    // Create donor object
    const newDonor = {
        id: Date.now(),
        name: name,
        age: age,
        bloodGroup: bloodGroup,
        district: district,
        city: city,
        phone: phone,
        registeredAt: new Date().toLocaleDateString()
    };

    // Save donor
    donors.push(newDonor);

    localStorage.setItem(
        "lifelinkDonors",
        JSON.stringify(donors)
    );

    // Success message
    alert("Registration Successful! Welcome to LifeLink ❤️");

    // Clear form
    donorForm.reset();

    console.log("Registered Donors:", donors);

});

// FIND DONOR SEARCH SYSTEM

function searchDonors() {

    const blood = document.getElementById("searchBlood").value;

    const district = document.getElementById("searchDistrict")
        .value.trim().toLowerCase();

    const city = document.getElementById("searchCity")
        .value.trim().toLowerCase();

    const results = document.getElementById("donorResults");

    const donors = JSON.parse(
        localStorage.getItem("lifelinkDonors")
    ) || [];

    // Filter matching donors
    const filteredDonors = donors.filter(donor => {

        return (
            (!blood || donor.bloodGroup === blood) &&
            (!district || donor.district.toLowerCase().includes(district)) &&
            (!city || donor.city.toLowerCase().includes(city))
        );

    });

    // No matching donors
    if (filteredDonors.length === 0) {

        results.innerHTML = `
            <div class="no-results">
                <h3>No Donors Found!</h3>
                <p>Try changing your search filters.</p>
            </div>
        `;

        return;
    }

    // Display donor cards
    results.innerHTML = filteredDonors.map(donor => `

        <div class="donor-card">

            <div class="donor-blood">
                ${donor.bloodGroup}
            </div>

            <h3>${donor.name}</h3>

            <p>📍 ${donor.city}, ${donor.district}</p>

            <p>Age: ${donor.age}</p>

            <p>Contact details are kept private in this demo.</p>

        </div>

    `).join("");

}

// LIFELINK - EMERGENCY REQUEST SYSTEM

const emergencyForm = document.getElementById("emergencyForm");

emergencyForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const patient = document.getElementById("patientName").value.trim();
    const blood = document.getElementById("requiredBlood").value;
    const hospital = document.getElementById("hospitalName").value.trim();
    const district = document.getElementById("requestDistrict").value.trim();
    const city = document.getElementById("requestCity").value.trim();
    const units = Number(document.getElementById("bloodUnits").value);
    const phone = document.getElementById("requestPhone").value.trim();
    const description = document.getElementById("requestDescription").value.trim();

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Enter a valid 10-digit contact number.");
        return;
    }

    if (units < 1 || units > 10) {
        alert("Enter units between 1 and 10.");
        return;
    }

    let requests = JSON.parse(
        localStorage.getItem("lifelinkRequests")
    ) || [];

    const newRequest = {
        id: Date.now(),
        patient: patient,
        bloodGroup: blood,
        hospital: hospital,
        district: district,
        city: city,
        units: units,
        phone: phone,
        description: description,
        status: "Pending",
        submittedAt: new Date().toLocaleString()
    };

    requests.push(newRequest);

    localStorage.setItem(
        "lifelinkRequests",
        JSON.stringify(requests)
    );

    alert("Emergency Request Submitted Successfully!");

    emergencyForm.reset();

    console.log("Emergency Requests:", requests);

});

// LIFELINK - DASHBOARD FUNCTIONALITY
function renderDashboard() {
    const requests = JSON.parse(
        localStorage.getItem("lifelinkRequests")
    ) || [];

    document.getElementById("totalRequests").textContent = requests.length;

    document.getElementById("pendingRequests").textContent =
        requests.filter(r => r.status === "Pending").length;

    document.getElementById("approvedRequests").textContent =
        requests.filter(r => r.status === "Approved").length;
    document.getElementById("rejectedRequests").textContent =
    requests.filter(r => r.status === "Rejected").length;

    const requestList = document.getElementById("requestList");
    requestList.innerHTML = "";

    const searchText = document.getElementById("searchRequest").value.toLowerCase();
    const bloodFilter = document.getElementById("filterBlood").value;
    const statusFilter = document.getElementById("filterStatus").value;

    const filteredRequests = requests.filter(request => {
        const matchesSearch =
           String(request.patient || "").toLowerCase().includes(searchText) ||
String(request.city || "").toLowerCase().includes(searchText);
        const matchesBlood =
            bloodFilter === "" || request.bloodGroup === bloodFilter;

        const matchesStatus =
            statusFilter === "" || request.status === statusFilter;

        return matchesSearch && matchesBlood && matchesStatus;
    });

    filteredRequests.forEach(request => {
        const index = requests.indexOf(request);

        const card = document.createElement("div");
        card.className = "dashboard-card";

        const details = document.createElement("p");
        details.textContent =
            `${request.patient} | ${request.bloodGroup} | ${request.city} | ${request.status}`;

        card.appendChild(details);

        if (request.status === "Pending") {
            const approveBtn = document.createElement("button");
            approveBtn.textContent = "Approve Request";
            approveBtn.className = "approve-btn";

            approveBtn.onclick = function () {
                requests[index].status = "Approved";
                localStorage.setItem("lifelinkRequests", JSON.stringify(requests));
                renderDashboard();
            };

            card.appendChild(approveBtn);

            const rejectBtn = document.createElement("button");
            rejectBtn.textContent = "Reject Request";
            rejectBtn.className = "reject-btn";

            rejectBtn.onclick = function () {
                requests[index].status = "Rejected";
                localStorage.setItem("lifelinkRequests", JSON.stringify(requests));
                renderDashboard();
            };

            card.appendChild(rejectBtn);
        }

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete Request";
        deleteBtn.className = "delete-btn";

        deleteBtn.onclick = function () {
            if (confirm("Are you sure you want to delete this request?")) {
                requests.splice(index, 1);
                localStorage.setItem("lifelinkRequests", JSON.stringify(requests));
                renderDashboard();
            }
        };

        card.appendChild(deleteBtn);
        requestList.appendChild(card);
    });
}

document.getElementById("searchRequest").addEventListener("input", renderDashboard);
document.getElementById("filterBlood").addEventListener("change", renderDashboard);
document.getElementById("filterStatus").addEventListener("change", renderDashboard);




        

renderDashboard();
