// Cookie პრომო ბანერისთვის
export function setCookie(name, value, maxAgeSeconds) {
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAgeSeconds}; path=/; SameSite=Lax`;
}

export function getCookie(name) {
  const pairs = document.cookie.split('; ');
  for (const pair of pairs) {
    const [key, value] = pair.split('=');
    if (key === name) {
      return decodeURIComponent(value);
    }
  }
  return null;
}

// ობიექტის (მომხმარებლის სახელის და მეილის) შენახვა local storage-ში
export function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value)); // ტექსტად ქცევა
}

export function loadFromStorage(key) {
  const saved = localStorage.getItem(key);
  if (saved === null) {
    return null;
  }
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}
