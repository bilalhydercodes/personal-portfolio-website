document.addEventListener('DOMContentLoaded', () => {
  const profileAvatar = document.querySelector('.profile-avatar');
  const dropdownMenu = document.querySelector('.dropdown-menu');

  if (profileAvatar && dropdownMenu) {
    profileAvatar.addEventListener('click', (event) => {
      event.stopPropagation();
      dropdownMenu.classList.toggle('active');
    });

    document.addEventListener('click', (event) => {
      if (!dropdownMenu.contains(event.target) && !profileAvatar.contains(event.target)) {
        dropdownMenu.classList.remove('active');
      }
    });
  }
});
