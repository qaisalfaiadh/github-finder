document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "https://api.github.com/users/";

  const form = document.getElementById("search-form");
  const input = document.getElementById("search-input");
  const mainContent = document.getElementById("main-content");
  const userProfileContainer = document.getElementById("user-profile");
  const reposContainer = document.getElementById("repos");
  const loader = document.getElementById("loader");
  const errorMessageContainer = document.getElementById("error-message");

  const showLoader = () => {
    loader.style.display = "block";
    mainContent.classList.add("hidden");
    errorMessageContainer.style.display = "none";
  };

  const hideLoader = () => (loader.style.display = "none");
  const showError = (message) => {
    mainContent.classList.add("hidden");
    errorMessageContainer.textContent = `😕 ${message}`;
    errorMessageContainer.style.display = "block";
  };
  const clearUI = () => {
    userProfileContainer.innerHTML = "";
    reposContainer.innerHTML = "";
    errorMessageContainer.style.display = "none";
    mainContent.classList.remove("hidden");
  };

  const fetchUserData = async (username) => {
    try {
      showLoader();
      const [userResponse, reposResponse] = await Promise.all([
        fetch(`${API_URL}${username}`),
        fetch(`${API_URL}${username}/repos?sort=created&per_page=8`),
      ]);

      if (!userResponse.ok)
        throw new Error("User not found. Please check the username.");

      const userData = await userResponse.json();
      const reposData = await reposResponse.json();

      clearUI();
      displayUser(userData);
      displayRepos(reposData);
    } catch (error) {
      showError(error.message);
    } finally {
      hideLoader();
    }
  };

  const displayUser = (user) => {
    const websiteUrl =
      user.blog && !user.blog.startsWith("http")
        ? `https://${user.blog}`
        : user.blog;

    const profileHTML = `
      <img src="${user.avatar_url}" alt="${user.login}" class="user-avatar">
      <h1>${user.name || user.login}</h1>
      <p class="username">@${user.login}</p>
      <p class="bio">${user.bio || "This user has no bio."}</p>

      <ul class="user-stats">
          <li>
              <a href="${user.html_url}?tab=followers" target="_blank">
                  <i class="fa-solid fa-users"></i>
                  <strong>${user.followers}</strong> followers
              </a>
          </li>
          <li>·</li>
          <li>
              <a href="${user.html_url}?tab=following" target="_blank">
                  <strong>${user.following}</strong> following
              </a>
          </li>
      </ul>

      <ul class="user-info">
          ${
            user.location
              ? `<li><i class="fa-solid fa-location-dot"></i> ${user.location}</li>`
              : ""
          }
          ${
            user.blog
              ? `<li><i class="fa-solid fa-link"></i> <a href="${websiteUrl}" target="_blank">${user.blog}</a></li>`
              : ""
          }
          ${
            user.twitter_username
              ? `<li><i class="fa-brands fa-x-twitter"></i><a href="https://twitter.com/${user.twitter_username}" target="_blank">@${user.twitter_username}</a></li>`
              : ""
          }
      </ul>
    `;
    userProfileContainer.innerHTML = profileHTML;
  };

  const displayRepos = (repos) => {
    if (repos.length === 0) {
      reposContainer.innerHTML = `<p>This user has no public repositories yet.</p>`;
      return;
    }

    const reposHTML = repos
      .map(
        (repo) => `
          <div class="repo-card">
            <div>
              <div class="repo-header">
                  <a href="${repo.html_url}" target="_blank">${repo.name}</a>
                  <span class="visibility">${repo.visibility}</span>
              </div>
              <p class="repo-description">${
                repo.description || "No description available."
              }</p>
            </div>
            <div class="repo-stats">
                ${
                  repo.language
                    ? `<div><span class="language-dot" style="background-color: ${getLanguageColor(
                        repo.language
                      )};"></span> <span>${repo.language}</span></div>`
                    : ""
                }
                <div><i class="fa-regular fa-star"></i> <span>${
                  repo.stargazers_count
                }</span></div>
                <div><i class="fa-solid fa-code-branch"></i> <span>${
                  repo.forks_count
                }</span></div>
            </div>
          </div>
        `
      )
      .join("");

    reposContainer.innerHTML = reposHTML;
  };

  const getLanguageColor = (language) => {
    const colors = {
      JavaScript: "#f1e05a",
      HTML: "#e34c26",
      CSS: "#563d7c",
      Python: "#3572A5",
      Java: "#b07219",
      TypeScript: "#2b7489",
      "C++": "#f34b7d",
      Ruby: "#701516",
      PHP: "#4F5D95",
      Go: "#00ADD8",
    };
    return colors[language] || "#cccccc";
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = input.value.trim();
    if (username) fetchUserData(username);
    input.value = "";
  });

  fetchUserData("octocat"); // default safe user
});
