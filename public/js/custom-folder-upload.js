//============================================================//
// OPTIONAL, MANUAL "CUSTOM FOLDERS" for Gallery/Documents      //
//                                                              //
// Off by default (default upload layout is untouched). When   //
// the admin flips the switch, they can add one or more named   //
// folders (e.g. "Basket", "E-Sport", "Futsal") and upload      //
// gallery/document files into each one separately. Every       //
// folder still gets its own Photos/Videos/Audio/Documents      //
// subfolder underneath it, applying the exact same rules as    //
// the default (no-folder) upload.                              //
//                                                              //
// This module only builds the UI (add/remove folder blocks,    //
// dropzone behavior). direct-upload.js reads the resulting     //
// data-folder-name off each block at submit time and sends it  //
// as the upload's customFolder.                                //
//============================================================//
(function () {
  "use strict";

  var panel = document.getElementById("customFoldersPanel");
  if (!panel) return; // Not on the activity form — nothing to do.

  var toggle = document.getElementById("useCustomFolders");
  var defaultSection = document.getElementById("defaultUploadSections");
  var nameInput = document.getElementById("newFolderNameInput");
  var addBtn = document.getElementById("addFolderBtn");
  var list = document.getElementById("folderBlocksList");
  var emptyMsg = document.getElementById("foldersEmptyMsg");
  var template = document.getElementById("folderBlockTemplate");
  if (!toggle || !defaultSection || !nameInput || !addBtn || !list || !template) return;

  function refreshEmptyMsg() {
    if (emptyMsg) emptyMsg.style.display = list.children.length ? "none" : "block";
  }

  // Same click-to-open + drag/drop visual behavior admin.js wires up for the
  // static dropzones, replicated here for the ones we create dynamically.
  function bindDropzone(drop) {
    var input = drop.querySelector("input[type=file]");
    drop.addEventListener("click", function () {
      if (input) input.click();
    });
    ["dragover", "dragleave", "drop"].forEach(function (evt) {
      drop.addEventListener(evt, function (e) {
        e.preventDefault();
        drop.classList.toggle("is-dragover", evt === "dragover");
        if (evt === "drop" && input && e.dataTransfer && e.dataTransfer.files.length) {
          input.files = e.dataTransfer.files;
        }
      });
    });
  }

  function existingFolderNames() {
    return Array.prototype.map.call(list.querySelectorAll("[data-folder-block]"), function (block) {
      return (block.getAttribute("data-folder-name") || "").toLowerCase();
    });
  }

  function flashInvalid(input) {
    input.classList.add("is-invalid");
    setTimeout(function () { input.classList.remove("is-invalid"); }, 1200);
  }

  function addFolder(rawName) {
    var name = String(rawName || "").trim();
    if (!name) return;
    if (existingFolderNames().indexOf(name.toLowerCase()) !== -1) {
      flashInvalid(nameInput);
      return;
    }

    var node = template.content.firstElementChild.cloneNode(true);
    node.setAttribute("data-folder-name", name);
    var label = node.querySelector("[data-folder-label]");
    if (label) label.textContent = name;

    node.querySelectorAll(".upload-drop").forEach(bindDropzone);
    var removeBtn = node.querySelector("[data-remove-folder-block]");
    if (removeBtn) {
      removeBtn.addEventListener("click", function () {
        node.remove();
        refreshEmptyMsg();
      });
    }

    list.appendChild(node);
    refreshEmptyMsg();
    nameInput.value = "";
    nameInput.focus();
  }

  addBtn.addEventListener("click", function () {
    addFolder(nameInput.value);
  });
  nameInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addFolder(nameInput.value);
    }
  });

  toggle.addEventListener("change", function () {
    if (toggle.checked) {
      panel.style.display = "block";
      defaultSection.style.display = "none";
      // Clear any files already queued in the default dropzones so
      // switching modes never uploads the same batch twice.
      defaultSection.querySelectorAll('input[type=file]').forEach(function (input) {
        input.value = "";
      });
    } else {
      panel.style.display = "none";
      defaultSection.style.display = "block";
      // Drop any folders (and whatever was queued inside them) so
      // switching back to the default mode starts clean.
      list.innerHTML = "";
      refreshEmptyMsg();
    }
  });

  refreshEmptyMsg();
})();
