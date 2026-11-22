import Pocketbase from 'pocketbase';

// Horizons serves PocketBase at /hcgi/platform. On other hosting set VITE_PB_URL
// at build time to the full PocketBase address (e.g. https://db.pharmaduck.com).
const POCKETBASE_API_URL = (import.meta.env.VITE_PB_URL || '').trim().replace(/\/+$/, '') || '/hcgi/platform';

const pocketbaseClient = new Pocketbase(POCKETBASE_API_URL);

// PocketBase 0.42+ answers 401 to any request carrying an expired or unknown
// token, public reads included.
if (typeof window !== 'undefined') {
    const { authStore } = pocketbaseClient;

    pocketbaseClient.afterSend = (response, data, options) => {
        if (response.status === 401 && authStore.token && options?.headers?.Authorization === authStore.token) {
            authStore.clear();
            window.location.reload();
        }

        return data;
    };

    if (authStore.token && !authStore.isValid) {
        authStore.clear();
    } else if (authStore.isValid && authStore.record?.collectionName) {
        pocketbaseClient
            .collection(authStore.record.collectionName)
            .authRefresh({ requestKey: null })
            .catch(() => {});
    }
}

export default pocketbaseClient;

export { pocketbaseClient };
