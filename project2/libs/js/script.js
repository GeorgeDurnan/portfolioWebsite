//create modals to ensure there isn't too many modal ojects
const modalPer = new bootstrap.Modal(document.getElementById(`editPersonnelModal`))
const modalLoc = new bootstrap.Modal(document.getElementById(`editLocationModal`))
const modalDep = new bootstrap.Modal(document.getElementById(`editDepartmentModal`))
const modalDelete = new bootstrap.Modal(document.getElementById("deleteModal"))
const modalFilter = new bootstrap.Modal(document.getElementById("filterModal"))

//-------------
//Utilities
//----------

//Used for testing modals to see if they hide data properly
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

//Clears the filters etc when table changed or when neccesary
function clear() {
  $("#searchInp").val("")
  $("#departmentFilter").val("")
  $("#locationFilter").val("")
  savedDep = ""
  savedLoc = ""
}
//Returns a sorted options for the edit and add dropdowns 
function getOptions(type, dataState) {
  let temp = []
  let data = dataState[type]

  data = Object.entries(data).sort(function (a, b) {
    if (a[1].name.trim().toLowerCase() < b[1].name.trim().toLowerCase()) {
      return -1;
    }
    if (a[1].name.trim().toLowerCase() > b[1].name.trim().toLowerCase()) {
      return 1;
    }
    return 0;
  })
  data.forEach(element => {
    temp.push(
      $("<option>", {
        value: element[0],
        text: element[1]["name"]
      })
    )
  })
  return temp
}
//Ajax call
async function getDataBlock(url, data = {}, method = "GET") {
  return $.ajax({
    url,
    type: method,
    data,
    dataType: "json"
  })

}
//Sorts data fron call into objects
async function dataSort(url, name, data) {
  const result = await getDataBlock(`./libs/php/getAll${url}.php`, {})
  let sorted = {}
  result["data"].forEach(datum => {
    sorted[datum["id"]] = {}
    data.forEach(column => {
      sorted[datum["id"]][column] = datum[column]
    })
  })
  return sorted
}
//Loads initial tables
function layTables() {
  fillPersonnel()
  fillDepartments()
  fillLocations()
}
//Calls all data for tables and then sorts them and returns them for use 
async function fillData() {
  const result = await Promise.all([dataSort("", "personnel", ["firstName", "lastName", "jobTitle", "departmentID", "email"]),
  dataSort("Departments", "departments", ["name", "locationID"]),
  dataSort("Locations", "locations", ["name"])
  ])
  const data = { "personnel": result[0], "departments": result[1], "locations": result[2] }
  return data
}


//--------
//Fill tables
//-------

//If no data given data is used from db
async function fillPersonnel(data = false) {
  const dataState = await fillData()
  if (!data) {
    data = dataState["personnel"]
  }
  const holder = []
  //Orders data by last name
  data = Object.entries(data).sort(function (a, b) {
    if (a[1].lastName.trim().toLowerCase() < b[1].lastName.trim().toLowerCase()) {
      return -1;
    }
    if (a[1].lastName.trim().toLowerCase() > b[1].lastName.trim().toLowerCase()


    ) {
      return 1;
    }
    return 0;
  });

  //Sets the table
  data.forEach(element => {
    const department = dataState["departments"][element?.[1]["departmentID"]]
    const locationID = department?.["locationID"] ?? null
    holder.push(
      `<tr>
    <td class="align-middle text-nowrap">
      ${element?.[1]?.["lastName"] ?? null}, ${element?.[1]?.["firstName"] ?? null}
    </td>
    <td class="align-middle text-nowrap d-none d-md-table-cell">
      ${element?.[1]?.["jobTitle"] ?? null}
    </td>
    <td class="align-middle text-nowrap d-none d-md-table-cell">
      ${dataState["departments"][element?.[1]["departmentID"]]?.["name"] ?? null}
    </td>
    <td class="align-middle text-nowrap d-none d-md-table-cell">
      ${element?.[1]?.["email"] ?? null}
    </td>
    <td class="align-middle text-nowrap d-none d-md-table-cell">
    ${dataState["locations"]?.[locationID]?.["name"] ?? null}
    </td>
    <td class="text-end text-nowrap">
      <button type="button" class="btn btn-primary btn-sm" data-id="${element?.[0] ?? null}"
      data-bs-toggle="modal" data-bs-target="#editPersonnelModal">
        <i class="fa-solid fa-pencil fa-fw"></i>
      </button>
      <button type="button" class="btn btn-primary btn-sm" data-bs-toggle="modal"
        data-bs-target="#deleteModal" data-type = "Person" data-id="${element?.[0] ?? null}">
        <i class="fa-solid fa-trash fa-fw"></i>
      </button>
    </td>
  </tr>`
    )
  })
  $("#personnelTableBody").empty()
  $("#personnelTableBody").append(holder)
}
//Fills department table
async function fillDepartments(data = false) {
  const dataState = await fillData()
  if (!data) {
    data = dataState["departments"]
  }
  const depHolder = []
  data = Object.entries(data).sort(function (a, b) {
    if (a[1].name.trim().toLowerCase() < b[1].name.trim().toLowerCase()) {
      return -1;
    }
    if (a[1].name.trim().toLowerCase() > b[1].name.trim().toLowerCase()) {
      return 1;
    }
    return 0;
  });
  try {
    data.forEach(dep => {
      depHolder.push(`
      <tr>
              <td class="align-middle text-nowrap">
                ${dep[1]["name"]}
              </td>
              <td class="align-middle text-nowrap d-none d-md-table-cell">
                ${dataState["locations"]?.[dep[1]["locationID"]]?.["name"] ?? null}
              </td>
              <td class="align-middle text-end text-nowrap">
                <button type="button" class="btn btn-primary btn-sm" data-id="${dep?.[0] ?? null}"
                data-bs-toggle="modal" data-bs-target="#editDepartmentModal">
                  <i class="fa-solid fa-pencil fa-fw"></i>
                </button>
                <button type="button" class="btn btn-primary btn-sm"  data-bs-toggle="modal" data-type="Department" data-id="${dep?.[0] ?? null}" data-bs-target="#deleteModal">
                  <i class="fa-solid fa-trash fa-fw"></i>
                </button>
              </td>
            </tr>`)
    })
    $("#departmentTableBody").empty()
    $("#departmentTableBody").append(depHolder)
  } catch (e) {
    console.log("something went wrong with data state")
    console.log(e)
  }
}
//Fills location table
async function fillLocations(data = false) {
  const dataState = await fillData()
  if (!data) {
    data = dataState["locations"]
  }
  data = Object.entries(data).sort(function (a, b) {
    if (a[1].name.trim().toLowerCase() < b[1].name.trim().toLowerCase()) {
      return -1;
    }
    if (a[1].name.trim().toLowerCase() > b[1].name.trim().toLowerCase()) {
      return 1;
    }
    return 0;
  });
  try {
    const locHolder = []
    try {
      data.forEach(location => {
        locHolder.push(`<tr>
        <td class="align-middle text-nowrap">
          ${location[1]["name"]}
        </td>
        <td class="align-middle text-end text-nowrap">
          <button type="button" class="btn btn-primary btn-sm" data-id="${location[0]}"
          data-bs-toggle="modal" data-bs-target="#editLocationModal">
            <i class="fa-solid fa-pencil fa-fw"></i>
          </button>
          <button type="button" class="btn btn-primary btn-sm"  data-bs-toggle="modal" data-type="Location" data-id="${location[0]}" data-bs-target="#deleteModal">
            <i class="fa-solid fa-trash fa-fw"></i>
          </button>
        </td>
      </tr>`)
      })
    } catch (e) {
      console.log(e)
    }

    $("#locationTableBody").empty()
    $("#locationTableBody").append(locHolder)
  } catch (e) {
    console.log(e)
  }
}

//Timeout ID to ensure multiple searches don't cause problems
let timeoutID
//Id of search
let searchID = 0

$("#searchInp").on("keyup", async function () {
  let dataState = await fillData()
  //Tries to filter the data if data does not need to be filtered it retusn false
  let parts = filterData(dataState)
  let data
  const query = $(this).val().trim().toLowerCase();
  //Increase search ID so the function knows what the most up to date search is
  searchID++
  //Clears the timeout so it will cancel rather than have lots of timeouts running concurrently causing problems
  clearTimeout(timeoutID)

  //Sets the type for DRY purposes
  let type
  if ($("#personnelBtn").hasClass("active")) {
    type = "personnel"
  } else {
    if ($("#departmentsBtn").hasClass("active")) {
      type = "departments"
    } else {
      type = "locations"
    }

  }
  //If the filtered data returned false it sets the parts to the dataState of the table they are on
  if (!parts) {
    parts = dataState[type]
  }
  //If their search is less than 3 letters no point searching the DB
  if (query.length < 3) {
    //Returns the parts given as the data
    data = parts
  } else {

    data = Object.entries(parts).filter((datum) => {
      //If the data has a location it will search this
      if (dataState["locations"]?.[datum[1]?.locationID]?.["name"].trim().toLowerCase().includes(query)) {
        return true
      }
      //If the data has a department it will compare the query
      if (dataState["departments"][datum[1]?.departmentID]?.["name"].trim().toLowerCase().includes(query)) {
        return true

      }
      //For all other data it will compare
      return Object.values(datum[1]).some((dati) => {
        const hold = dati.toString().trim().toLowerCase()
        return hold.includes(query)
      })
    })
    data = Object.fromEntries(data)
  }
  //Checks which table and then populates that with the new data
  if ($("#personnelBtn").hasClass("active")) {
    fillPersonnel(data)
  } else {
    if ($("#departmentsBtn").hasClass("active")) {
      fillDepartments(data)
    } else {
      fillLocations(data)
    }

  }



});

$("#refreshBtn").click(async function () {
  //When refreshed search and filter reset
  clear()

  //Simply refresh the data
  if ($("#personnelBtn").hasClass("active")) {

    await fillPersonnel()

  } else {

    if ($("#departmentsBtn").hasClass("active")) {
      await fillDepartments()

    } else {

      await fillLocations()

    }

  }

});
//-------------
//Filter button
//------------

//Speed up ensure it doesn't have to change the options again if data unchanged
let speedUP

//These ensure the filters stay the same if option changed without saving
let savedLoc = ""
let savedDep = ""

//Used to filter data, is used both by the filter button and the search
function filterData(dataState) {

  //If location and department data is unset it returns false used by search to check if there is filtering
  if ($("#locationFilter").val() == "" && $("#departmentFilter").val() == "") {
    savedLoc = ""
    savedDep = ""
    return false
  }
  let data
  //If filtering the department table
  if ($("#departmentsBtn").hasClass("active")) {
    //Gets the filtered location ID from the html
    savedLoc = $("#locationFilter").val()
    data = Object.entries(dataState["departments"]).filter((element) => {
      if (element[1]?.["locationID"] == savedLoc) {
        return true
      }
    })

  } else {
    //If filtering the personnel table

    savedLoc = $("#locationFilter").val()
    savedDep = $("#departmentFilter").val()

    //The values automatically turn false if an option on the other is picked so if false it is the other

    //If location chosen
    if (savedLoc) {

      data = Object.entries(dataState["personnel"]).filter((element) => {
        //Department id from personell 
        const id = element[1]?.["departmentID"] ?? null
        //Then used to get location from departments data to compare
        if (dataState["departments"]?.[id]?.["locationID"] == savedLoc) {
          return true
        }
      })
      //If department filter chosen
    } else {
      data = Object.entries(dataState["personnel"]).filter((element) => {
        if (element[1]?.["departmentID"] == savedDep) {
          return true
        }
      })
    }
  }
  //Returns it with the ID's on the objects
  return Object.fromEntries(data)
}

//When filter button clicked
$("#filterBtn").click(async function () {
  const dataState = await fillData()

  //Sets up modal before modal shown

  //If department table open hide the department filter
  if ($("#departmentsBtn").hasClass("active")) {
    $("#dep-filter").hide()
  }

  //If the department data is the saem don't resort the data use the ones already saved in the HTMl
  if (speedUP !== JSON.stringify(dataState)) {
    $("#departmentFilter").append(getOptions("departments", dataState))
    $("#locationFilter").append(getOptions("locations", dataState))
  }

  //Set speedup to that data state for comparison later
  speedUP = JSON.stringify(dataState)

  //Finally show it
  modalFilter.show()

})

//Used to ensure user can't pick both a department and a location filter
$('.filter-choice').on("change", function () {
  let changed = this.id

  if (changed == "departmentFilter") {
    $("#locationFilter").val("")
  } else {
    $("#departmentFilter").val("")
  }
})

//When save clicked
$("#filterForm").on("submit", async function (e) {
  e.preventDefault()
  const dataState = await fillData()

  //Clears the search bar
  $("#searchInp").val("")

  //Filters the data 
  const data = filterData(dataState)

  //Refills the tables based on which table being looked at
  if ($("#departmentsBtn").hasClass("active")) {
    fillDepartments(data)
  } else {
    fillPersonnel(data)
  }


  modalFilter.hide()
})
//When modal closes ensure the dep filter is shown and also ensure the location and department do not save the choices if..
//choices are changed without saving
$("#filterModal").on("hidden.bs.modal", async function (e) {
  $("#dep-filter").show()
  $("#locationFilter").val(savedLoc)
  $("#departmentFilter").val(savedDep)
})

//------------
//Add to database logic
//------------


$("#addBtn").click(async function () {
  const dataState = await fillData()
  if ($("#personnelBtn").hasClass("active")) {
    $("#editPersonnelEmployeeID").val("");
    $("#editPersonnelFirstName").val("");
    $("#editPersonnelLastName").val("");
    $("#editPersonnelJobTitle").val("");
    $("#editPersonnelEmailAddress").val("");
    $('#title-per').text("Add new Employee")

    $("#editPersonnelDepartment").html("");
    let temp = getOptions("departments", dataState)
    temp.unshift($("<option>", {
      value: "",
      text: "Select a department",
      disabled: true,
      selected: true,
      hidden: true
    }))
    $("#editPersonnelDepartment").append(temp)
    $("#editPersonnelDepartment").val("");

    modalPer.show()

  } else {

    if ($("#departmentsBtn").hasClass("active")) {

      $('#title-dep').text("Add new Department")
      if (!dataState["departments"]) {
        dataState["departments"] = await getDataBlock("./libs/php/getAllDepartments.php", {})
      }
      if (!dataState["locations"]) {
        dataState["locations"] = await getDataBlock("./libs/php/getAllLocations.php", {})
      }
      $("#editDepartmentID").val("");
      $("#editDepartmentName").val("");

      $("#editDepartmentLocation").html("");
      let temp = getOptions("locations", dataState)
      temp.unshift($("<option>", {
        value: "",
        text: "Select a location",
        disabled: true,
        selected: true,
        hidden: true
      }))

      $("#editDepartmentLocation").append(temp)
      $("#editDepartmentLocation").val("");
      //Stops too many modals creating a memory leak
      modalDep.show();
      //Location
    } else {
      $('#title-loc').text("Add new Location")
      $("#editLocationID").val("");
      $("#editLocationName").val('');

      modalLoc.show();

    }

  }

});

//-------------
//Logic for when tables changes
//


//It clears the filter and search refills the table and also ensures that the filter button is not active on the locations table

$("#personnelBtn").click(async function () {
  // Call function to refresh personneltable
  clear()
  await fillPersonnel()
  $("#filterBtn").prop("disabled", false)
});

$("#departmentsBtn").click(async function () {
  clear()
  await fillDepartments()
  $("#filterBtn").prop("disabled", false)
});

$("#locationsBtn").click(async function () {
  clear()
  await fillLocations()
  $("#filterBtn").prop("disabled", true)

});

//-------------
//Edit button logic
//-------------

$("#editPersonnelModal").on("show.bs.modal", async function (e) {
  const dataState = await fillData()
  const id = $(e.relatedTarget).attr("data-id")
  //The add.click logic handles the add modal so if no ID it sets up the edit looks after the 
  if (id) {
    const person = await getDataBlock(`./libs/php/getPersonnelByID.php?id=${id}`, {})

    $("#editPersonnelEmployeeID").val(person.data.personnel[0].id);
    $("#editPersonnelFirstName").val(person.data.personnel[0].firstName);
    $("#editPersonnelLastName").val(person.data.personnel[0].lastName);
    $("#editPersonnelJobTitle").val(person.data.personnel[0].jobTitle);
    $("#editPersonnelEmailAddress").val(person.data.personnel[0].email);

    $("#editPersonnelDepartment").html("");
    $("#editPersonnelDepartment").append(getOptions("departments", dataState))
    $("#editPersonnelDepartment").val(person.data.personnel[0].departmentID);
    //Stops too many modals creating a memory leak
    $("#title-per").text("Edit Employee")
  }

  //Shows the inner and footer and hides the loading
  $("#personell-inner").show()
  $("#personell-footer").show()
  $("#modal-loading-personell").hide()


});

//When personnel moda closes it hides all the content and shows the loading again
$("#editPersonnelModal").on("hidden.bs.modal", async function (e) {
  $("#personell-inner").hide()
  $("#personell-footer").hide()
  $("#modal-loading-personell").show()
  $("#title-per").text("")
})


//Edit department logic
$("#editDepartmentModal").on("show.bs.modal", async function (e) {
  const dataState = await fillData()
  const id = $(e.relatedTarget).attr("data-id")
  if (id) {
    const department = dataState["departments"][id]
    $("#editDepartmentID").val(id);
    $("#editDepartmentName").val(department["name"]);

    $("#editDepartmentLocation").html("");
    $("#title-dep").text("Edit Department")
    $("#editDepartmentLocation").append(getOptions("locations", dataState))
    $("#editDepartmentLocation").val(department["locationID"]);
  }

  $("#department-inner").show()
  $("#dep-footer").show()
  $("#modal-loading-department").hide()
  //Stops too many modals creating a memory leak


});
$("#editDepartmentModal").on("hidden.bs.modal", async function (e) {
  $("#department-inner").hide()
  $("#dep-footer").hide()
  $("#modal-loading-department").show()
  $("#title-dep").text("")
})


//Edit location logic
$("#editLocationModal").on("show.bs.modal", async function (e) {
  const dataState = await fillData()
  const id = $(e.relatedTarget).attr("data-id")
  if (id) {
    const locationEl = dataState["locations"][id]
    $("#editLocationID").val(id);
    $("#editLocationName").val(locationEl["name"]);
    $("#title-loc").text("Edit Location")
  }
  $("#location-inner").show()
  $("#loc-footer").show()
  $("#modal-loading-location").hide()

});
$("#editLocationModal").on("hidden.bs.modal", async function (e) {
  $("#location-inner").hide()
  $("#loc-footer").hide()
  $("#modal-loading-location").show()
  $("#title-loc").text("")
})

//-----------
//DRY logic for submitting edit or add 
//------------
function editSubmit({ form, id, url, modal, data }) {
  // listner created
  $(`#edit${form}Form`).on("submit", async function (e) {
    e.preventDefault();
    //Edit person

    //Gets ID from hideen input
    const currentId = $(id).val()

    //Gets all data from their values and puts its in data for the AJAX call
    const formData = Object.fromEntries(
      Object.entries(data).map(([key, value]) => [
        key,
        $(value).val()
      ])
    )
    //For and edit call
    if (currentId) {
      formData["id"] = currentId
      const result = await getDataBlock(`./libs/php/edit${url}.php`, formData, "POST")
      console.log(formData)
      console.log(result)
      //For an insert call
    } else {
      const result = await getDataBlock(`./libs/php/insert${url}.php`, formData , "POST")
    }
    //Hides the passed modal
    modal.hide()
  })
}

//For personnel
editSubmit({
  form: "Personnel", id: "#editPersonnelEmployeeID",
  url: "Person", modal: modalPer,
  data: {
    firstName: "#editPersonnelFirstName",
    lastName: "#editPersonnelLastName",
    jobTitle: "#editPersonnelJobTitle",
    email: "#editPersonnelEmailAddress",
    departmentID: "#editPersonnelDepartment"
  },
})
//For departments
editSubmit({
  form: "Department", id: "#editDepartmentID",
  url: "Department", modal: modalDep,
  data: {
    name: "#editDepartmentName",
    locationID: "#editDepartmentLocation"
  }
})
//For locations
editSubmit({
  form: "Location", id: "#editLocationID",
  url: "Location", modal: modalLoc,
  data: {
    name: "#editLocationName"
  }
})

//--------------------
//Delete logic
//--------------------


//When delete modal opened
$("#deleteModal").on("show.bs.modal", async function (e) {
  const dataState = await fillData()

  //Gets data set in delete button
  const id = $(e.relatedTarget).attr("data-id")

  const type = $(e.relatedTarget).attr("data-type")

  //Sets title based on typr
  $("#title-delete").text(`Delete ${type}`)
  //If personnel set delete info text to full name
  if (type == "Person") {
    $("#delete-text").html(`${dataState["personnel"][id]["firstName"]} ${dataState["personnel"][id]["lastName"]}`)
    //Else set it to name as oth location and department share name 
  } else {
    //Check if you can delete it
    const result = await getDataBlock(`./libs/php/check${type}.php`, { id: id })
    //Returns number of dependencies that would be affected
    const num = result["data"]["num"]

    //Check what type it is then access that part of the data
    if (type == "Department") {
      $("#delete-text").text(`${dataState["departments"][id]["name"]}`)
    } else {
      $("#delete-text").text(`${dataState["locations"][id]["name"]}`)
    }
    //If more than one dependency affected
    if (num > 0) {
      $("#delete-submit").hide()
      $("#delete-text-main").hide()
      //Set number of dependencies affeceted
      $("#delete-bad-text").text(num)
      //Then show the bad text
      $("#delete-bad-text-main").show()
    }
  }
  //Hide loading and show the inner  set the ID for the submit to use 
  $("#delete-id").val(id)
  $("#delete-type").val(type)
  $("#modal-loading-delete").hide()
  $("#delete-footer").show()
  $("#inner-modal-delete").show()


})

//When confirm delete clicked
$("#deleteForm").on("submit", async function (e) {
  e.preventDefault();
  //Gets info from hidden inputs 
  const ID = $("#delete-id").val()
  const type = $("#delete-type").val()

  //Sets data for AJAX call
  let data =
  {
    id: ID
  }

  //Sets URL based on type
  const result = await getDataBlock(`./libs/php/delete${type}ByID.php`, data, "POST")

  //Hides modal
  modalDelete.hide()
})

//When delete modal closed reset it 
$("#deleteModal").on("hidden.bs.modal", function (e) {
  $("#delete-submit").show()
  $("#delete-id").val("")
  $("#delete-type").val("")
  $("#delete-footer").hide()
  $("#inner-modal-delete").hide()
  $("#modal-loading-delete").show()
  $("#delete-text-main").show()
  $("#delete-bad-text-main").hide()
})
layTables()