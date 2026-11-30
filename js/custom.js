// Youtube API

const API_KEY = "AIzaSyCQyRMfvDuTbmd0BN6OvOLn3m1r12w82_g"; // Gunakan key Anda
const CHANNEL_ID = "UCgtvqZ0dLEpi0Ugwl366a5A";

// 1. Ambil Profil & Subscriber
fetch(
  `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${CHANNEL_ID}&key=${API_KEY}`,
)
  .then((res) => res.json())
  .then((data) => {
    const channel = data.items[0];
    document.getElementById("yt-profile-pic").src =
      channel.snippet.thumbnails.medium.url;
    document.getElementById("yt-channel-name").innerText =
      channel.snippet.title;

    // Format angka agar ada titik ribuan
    const subs = parseInt(channel.statistics.subscriberCount).toLocaleString(
      "id-ID",
    );
    document.getElementById("yt-subscriber").innerText = subs + " Subscribers";
  });

// 2. Ambil Video Terbaru
fetch(
  `https://www.googleapis.com/youtube/v3/search?key=${API_KEY}&channelId=${CHANNEL_ID}&maxResults=1&order=date&part=snippet`,
)
  .then((res) => res.json())
  .then((data) => {
    const videoId = data.items[0].id.videoId;
    const container = document.getElementById("yt-video-container");

    // Masukkan iframe ke dalam container
    container.innerHTML = `
        <iframe class="embed-responsive-item" 
                src="https://www.youtube.com/embed/${videoId}?rel=0" 
                allowfullscreen>
        </iframe>`;
  })
  .catch((err) => console.error("Gagal memuat data YouTube:", err));

// IG API
const META_ACCESS_TOKEN =
  "IGAAjST5cNpcZABZAFprN2l3SXVVQTVYUTBOMFlqcXg5RHhkU21wRXd3aWNnVmhsNHQ2ZAGt2TERadlBnekJPMFNkb0NubFQ1ZAzdaTVRTY3ZA3TWRqWWdQc2xnUm14b3p4RFNlekQwb3NVOEhnSDlkMV82MkUyVENEdWRmY2dpa2pXZAwZDZD";

const META_USER_URL = `https://graph.instagram.com/me?fields=id,username,account_type,media_count,followers_count,profile_picture_url&access_token=${META_ACCESS_TOKEN}`;
const META_FEED_URL = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&access_token=${META_ACCESS_TOKEN}`;

// 1. AMBIL PROFIL INSTAGRAM (Username & Followers)
fetch(META_USER_URL)
  .then(async (res) => {
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error?.message || `HTTP ${res.status}`);
    }
    return data;
  })
  .then((profileData) => {
    if (profileData.username) {
      const picEl = document.getElementById("ig-profile-pic");
      const userEl = document.getElementById("ig-username");
      const followersEl = document.getElementById("ig-followers");

      if (picEl) {
        picEl.src = profileData.profile_picture_url || "images/saya.png";
      }
      if (userEl) {
        userEl.innerText = `@${profileData.username}`;
      }
      if (followersEl) {
        const followers =
          profileData.followers_count !== undefined
            ? profileData.followers_count
            : "49";
        followersEl.innerText = `${followers} Followers`;
      }
    }
  })
  .catch((err) => {
    console.error("Gagal memuat profil Instagram:", err.message);
  });

// 2. AMBIL FEED / REELS INSTAGRAM
fetch(META_FEED_URL)
  .then(async (res) => {
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error?.message || `HTTP ${res.status}`);
    }
    return data;
  })
  .then((feedData) => {
    const feedContainer = document.getElementById("ig-feed");
    if (!feedContainer) return;

    if (feedData && Array.isArray(feedData.data) && feedData.data.length > 0) {
      const latestPosts = feedData.data.slice(0, 6);
      const itemsHtml = latestPosts
        .map((post) => {
          const imageSrc =
            post.media_type === "VIDEO"
              ? post.thumbnail_url || post.media_url
              : post.media_url;

          return `
                    <div class="col-4">
                        <div class="ig-thumbnail" style="margin-bottom: 15px;">
                            <a href="${post.permalink}" target="_blank" rel="noopener noreferrer">
                                <img src="${imageSrc}" class="img-fluid" alt="Instagram Post" style="object-fit: cover; height: 150px; width: 100%;">
                            </a>
                        </div>
                    </div>
                `;
        })
        .join("");

      feedContainer.innerHTML = itemsHtml;
    } else {
      feedContainer.innerHTML =
        '<p class="text-center" style="color:#aaa; font-size:13px;">Belum ada postingan Instagram.</p>';
    }
  })
  .catch((err) => {
    console.error("Error Instagram Feed:", err.message);
    const feedContainer = document.getElementById("ig-feed");
    if (feedContainer) {
      feedContainer.innerHTML =
        '<p class="text-center" style="color:#aaa; font-size:13px;">Gagal memuat feed Instagram.</p>';
    }
  });
