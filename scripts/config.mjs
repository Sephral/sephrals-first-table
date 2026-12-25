/**
 * Constants and small helpers shared by the scripts of the module. The module runs on Foundry 13 and 14, so it uses
 * game.i18n instead of the v14 global _loc.
 */

import {systemKey} from "./tour-logic.mjs";

/** The id of this module. */
export const MODULE_ID = "sephrals-first-table";

/** The folder of the module's templates. */
export const TEMPLATES = `modules/${MODULE_ID}/templates`;

/** The Foundry versions the module was verified against (see the self test). */
export const TESTED_VERSIONS = {core: "14.371"};

/**
 * Read a setting of this module.
 * @param {string} key
 * @returns {*}
 */
export function setting(key) {
  return game.settings.get(MODULE_ID, key);
}

/**
 * The names of the sidebar tabs as they stand on this screen: tabCombat, tabJournal and so on. Foundry names them, in its
 * own language and with the words of its translation, so a text of the tour never calls a tab by another name.
 * @returns {Record<string, string>}
 */
export function tabNames() {
  const names = {};
  for ( const [id, {tooltip, documentName} = {}] of Object.entries(ui.sidebar?.constructor?.TABS ?? {}) ) {
    const button = document.querySelector(`#sidebar [data-action="tab"][data-tab="${id}"]`);
    const key = tooltip ?? (documentName ? getDocumentClass(documentName)?.metadata?.labelPlural : "") ?? "";
    names[`tab${id.charAt(0).toUpperCase()}${id.slice(1)}`] = button?.ariaLabel || game.i18n.localize(key) || id;
  }
  return names;
}

/**
 * Localize a key, with optional data. A text written for the world's game system wins (see systemKey).
 * @param {string} key
 * @param {object} [data]
 * @returns {string}
 */
export function t(key, data) {
  const name = systemKey(key, game.system?.id, k => game.i18n.has(k));
  if ( game.i18n.localize(name).includes("{tab") ) data = {...tabNames(), ...data};
  return data ? game.i18n.format(name, data) : game.i18n.localize(name);
}

/**
 * Escape a value for HTML.
 * @param {*} value
 * @returns {string}
 */
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;",
    "'": "&#39;"})[ch]);
}

/**
 * Is a window open or on its way? While an application renders, its "rendered" flag is false, and a redraw asked
 * for in that moment would be lost.
 * @param {ApplicationV2|undefined} app
 * @returns {boolean}
 */
export function isShown(app) {
  const states = foundry.applications.api.ApplicationV2.RENDER_STATES;
  return !!app && ((app.state === states.RENDERED) || (app.state === states.RENDERING));
}

/**
 * Open Foundry's settings on the tab of this module.
 */
export async function openSettings() {
  const sheet = game.settings.sheet;
  await sheet.render({force: true});
  try {
    sheet.changeTab(MODULE_ID, "categories");
  } catch(err) {
    console.warn(`${MODULE_ID} | The settings have no tab for this module`, err);
  }
  sheet.bringToFront?.();
}

/**
 * Put a gear into the title bar of a window that opens the settings of this module.
 * @param {HTMLElement} frame   The window frame
 */
export function addSettingsGear(frame) {
  const header = frame?.querySelector(".window-header");
  if ( !header || header.querySelector(".sft-settings") ) return;
  const gear = document.createElement("button");
  gear.type = "button";
  gear.className = "header-control icon fa-solid fa-gear sft-settings";
  gear.dataset.tooltip = t("SFT.gear");
  gear.setAttribute("aria-label", t("SFT.gear"));
  gear.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    openSettings();
  });
  const anchor = header.querySelector("[data-action=toggleControls]") ?? header.querySelector("[data-action=close]");
  if ( anchor ) anchor.before(gear);
  else header.append(gear);
}

/** The module's flags of a user: the progress of the tour and the GM's invitation. */
export function userFlags(user) {
  return user?.flags?.[MODULE_ID] ?? {};
}

/**
 * Is Foundry 14 (or newer) running?
 * @returns {boolean}
 */
export function isV14() {
  return game.release.generation >= 14;
}
