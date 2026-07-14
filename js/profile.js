document.addEventListener("DOMContentLoaded", () => {
  EFile.initShell();

  const form = document.getElementById("profileForm");
  const imageInput = document.getElementById("imageInput");
  const changePhoto = document.getElementById("changePhoto");
  const profileImage = document.getElementById("profileImage");
  const cardName = document.getElementById("cardName");
  const cardDepartment = document.getElementById("cardDepartment");
  const fields = {
    fullName: document.getElementById("fullName"),
    email: document.getElementById("email"),
    department: document.getElementById("department"),
    phone: document.getElementById("phone"),
    password: document.getElementById("password"),
  };

  function currentProfile() {
    const user = EFile.getUser() || {};
    return {
      ...user,
      fullName: user.fullName || user.username || user.name || "",
      profileImage: user.profileImage || user.image || "",
    };
  }

  function loadProfile() {
    const profile = currentProfile();
    fields.fullName.value = profile.fullName || "";
    fields.email.value = profile.email || "";
    fields.department.value = profile.department || "";
    fields.phone.value = profile.phone || "";
    fields.password.value = "";
    profileImage.src = profile.profileImage || "me.png";
    cardName.textContent = profile.fullName || EFile.displayName(profile);
    cardDepartment.textContent = profile.department || "Department not set";
    EFile.syncUserUI();
  }

  function saveProfile(updates) {
    const previousProfile = currentProfile();
    const profile = { ...previousProfile, ...updates };
    const users = EFile.read(EFile.STORAGE_KEYS.users, []);
    let matched = false;
    const nextUsers = users.map((user) => {
      if (user.id === previousProfile.id || user.email === previousProfile.email) {
        matched = true;
        return { ...user, ...profile };
      }
      return user;
    });

    try {
      EFile.write(EFile.STORAGE_KEYS.currentUser, profile);
      EFile.write(EFile.STORAGE_KEYS.profile, profile);
      EFile.write(EFile.STORAGE_KEYS.users, matched ? nextUsers : [...users, profile]);
      loadProfile();
      return true;
    } catch (error) {
      EFile.toast("Profile could not be saved. Remove large uploaded files or choose a smaller photo.", "error");
      return false;
    }
  }

  function resizeProfileImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Image could not be read."));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("Image could not be loaded."));
        image.onload = () => {
          const size = 512;
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          const scale = Math.max(size / image.width, size / image.height);
          const width = image.width * scale;
          const height = image.height * scale;
          const x = (size - width) / 2;
          const y = (size - height) / 2;

          canvas.width = size;
          canvas.height = size;
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, size, size);
          context.drawImage(image, x, y, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const updates = {
      fullName: fields.fullName.value.trim(),
      username: fields.fullName.value.trim(),
      email: fields.email.value.trim().toLowerCase(),
      department: fields.department.value.trim(),
      phone: fields.phone.value.trim(),
    };

    if (!updates.fullName || !updates.email) {
      EFile.toast("Name and email are required.", "error");
      return;
    }

    if (fields.password.value.trim()) {
      updates.password = fields.password.value.trim();
    }

    if (saveProfile(updates)) EFile.toast("Profile updated.");
  });

  changePhoto.addEventListener("click", () => imageInput.click());

  imageInput.addEventListener("change", async () => {
    const file = imageInput.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      EFile.toast("Please choose an image file.", "error");
      imageInput.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      EFile.toast("Profile photo must be smaller than 8 MB.", "error");
      imageInput.value = "";
      return;
    }

    try {
      const imageData = await resizeProfileImage(file);
      const saved = saveProfile({ profileImage: imageData, image: imageData });
      imageInput.value = "";
      if (saved) EFile.toast("Profile photo updated.");
    } catch (error) {
      imageInput.value = "";
      EFile.toast("Photo upload failed. Try another image.", "error");
    }
  });

  loadProfile();
});
