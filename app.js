const form = document.getElementById("contactForm");
const list = document.getElementById("contactList");
const emptyState = document.getElementById("emptyState");
const search = document.getElementById("search");
const editIndex = document.getElementById("editIndex");
const resetBtn = document.getElementById("resetBtn");
const themeToggle = document.getElementById("themeToggle");
const phoneInput = document.getElementById("phone");

const fields = [
  "firstName",
  "lastName",
  "phone",
  "email",
  "company",
  "position",
  "department",
  "city",
  "address",
  "notes",
];

let contacts = [];
let phoneInvalidNotified = false;

const getFormData = () => {
  const data = {};
  for (const id of fields) {
    data[id] = document.getElementById(id).value.trim();
  }
  return data;
};

const clearForm = () => {
  form.reset();
  editIndex.value = "";
  form.querySelector("button[type='submit']").textContent = "Guardar contacto";
};

const validate = (data) => {
  if (fields.some((id) => !data[id])) {
    return "Completa todos los campos.";
  }
  if (!/^\d{8}$/.test(data.phone)) {
    return "El teléfono debe tener exactamente 8 dígitos.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return "El correo no es válido.";
  }
  return "";
};

const render = (items) => {
  list.innerHTML = "";
  if (!items.length) {
    emptyState.style.display = "block";
    return;
  }
  emptyState.style.display = "none";
  items.forEach((contact, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${contact.firstName} ${contact.lastName}</td>
      <td>${contact.phone}</td>
      <td>${contact.email}</td>
      <td>${contact.company}</td>
      <td>${contact.position}</td>
      <td>${contact.department}</td>
      <td>${contact.city}</td>
      <td>${contact.address}</td>
      <td>${contact.notes}</td>
      <td class="action-links">
        <button data-action="edit" data-index="${index}">Editar</button>
        <button data-action="delete" data-index="${index}">Eliminar</button>
      </td>
    `;
    list.appendChild(tr);
  });
};

const saveContact = (data) => {
  const isEdit = editIndex.value !== "";
  if (isEdit) {
    contacts[Number(editIndex.value)] = data;
  } else {
    contacts.push(data);
  }
  clearForm();
  render(contacts);
  if (isEdit) {
    Swal.fire({
      icon: "success",
      title: "Cambios guardados",
      text: "El contacto fue actualizado correctamente.",
    });
  }
};

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = getFormData();
  const error = validate(data);
  if (error) {
    return;
  }
  saveContact(data);
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (button.dataset.action === "edit") {
    const contact = contacts[index];
    fields.forEach((id) => {
      document.getElementById(id).value = contact[id];
    });
    editIndex.value = index;
    form.querySelector("button[type='submit']").textContent = "Actualizar";
  }
  if (button.dataset.action === "delete") {
    Swal.fire({
      icon: "warning",
      title: "¿Estás seguro?",
      text: "¿Estás seguro de eliminar el contacto registrado?",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    }).then((result) => {
      if (result.isConfirmed) {
        contacts.splice(index, 1);
        render(contacts);
      }
    });
  }
});

search.addEventListener("input", () => {
  const term = search.value.toLowerCase();
  const filtered = contacts.filter((contact) => {
    return (
      contact.firstName.toLowerCase().includes(term) ||
      contact.lastName.toLowerCase().includes(term) ||
      contact.company.toLowerCase().includes(term) ||
      contact.phone.includes(term)
    );
  });
  render(filtered);
});

resetBtn.addEventListener("click", () => {
  clearForm();
});

phoneInput.addEventListener("input", () => {
  const hasNonDigits = /\D/.test(phoneInput.value);
  if (hasNonDigits && !phoneInvalidNotified) {
    phoneInvalidNotified = true;
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Something went wrong!",
      footer: '<a href="#">Why do I have this issue?</a>',
    });
  }
  const digitsOnly = phoneInput.value.replace(/\D/g, "").slice(0, 8);
  if (phoneInput.value !== digitsOnly) {
    phoneInput.value = digitsOnly;
  }
  if (!hasNonDigits) {
    phoneInvalidNotified = false;
  }
});

const applyTheme = (mode) => {
  document.documentElement.dataset.theme = mode;
  themeToggle.textContent = mode === "dark" ? "Modo claro" : "Modo oscuro";
  themeToggle.setAttribute("aria-pressed", mode === "dark" ? "true" : "false");
};

let currentTheme = "light";
applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  applyTheme(currentTheme);
});

render(contacts);
