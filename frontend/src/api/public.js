import api from './axiosInstance';

const P = '/backend/api/public';
const data = (p) => p.then((r) => r.data.data);

export const getGallery = () => data(api.get(`${P}/gallery.php`));
export const getTestimonials = () => data(api.get(`${P}/testimonials.php`));
export const getNotices = () => data(api.get(`${P}/notices.php`));
export const getSettings = () => data(api.get(`${P}/settings.php`));
export const getCaptcha = () => data(api.get(`${P}/captcha.php`));
export const submitAdmission = (body) => data(api.post(`${P}/admissions.php`, body));
export const applyTc = (body) => data(api.post(`${P}/tc_apply.php`, body));
export const lookupTc = (body) => data(api.post(`${P}/tc_lookup.php`, body));
export const createRegistration = (formData) => data(api.post(`${P}/registration_create.php`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }));
export const verifyRegistration = (body) => data(api.post(`${P}/registration_verify.php`, body));
export const getAcknowledgement = (token) => data(api.get(`${P}/registration_ack.php`, { params: { token } }));
export const downloadUrl = (id) => `${api.defaults.baseURL}${P}/download.php?id=${id}`;
export const downloadPageUrl = (slug) => `${api.defaults.baseURL}${P}/download.php?page=${encodeURIComponent(slug)}`;
export const getPage = (slug) => data(api.get(`${P}/pages.php`, { params: { slug } }));
export const sendContact = (body) => data(api.post(`${P}/contact.php`, body));

export const getEvents = () => data(api.get(`${P}/events.php`));
export const getEvent = (id) => data(api.get(`${P}/events.php`, { params: { id } }));
export const ZIP_BATCH = 10; // must match BATCH in backend/api/public/event_zip.php
export const eventZipUrl = (id, type = 'photo', part = 1) => `${api.defaults.baseURL}${P}/event_zip.php?id=${id}&type=${type}&part=${part}`;

// Photos are shown as light WebP copies; downloads should give the untouched original.
export const originalPhotoUrl = (url = '') => {
  const m = /\/backend\/uploads\/([a-f0-9]{16}\.webp)$/.exec(String(url).split('?')[0]);
  return m ? `${P}/original.php?f=${m[1]}` : url;
};
