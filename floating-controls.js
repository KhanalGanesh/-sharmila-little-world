/* Legacy floating settings removed.
   The floating chat button is created and managed by chat.js.
   All website settings now live in the hamburger menu. */
(() => {
  "use strict";
  function removeLegacySettings() {
    ["pinkIconStack","worldSettingsMenu","settingsToggle","worldReminderBox"].forEach(id=>{
      const node=document.getElementById(id);
      if(node) node.remove();
    });
  }
  if(document.readyState==="loading") {
    document.addEventListener("DOMContentLoaded",removeLegacySettings,{once:true});
  } else {
    removeLegacySettings();
  }
})();