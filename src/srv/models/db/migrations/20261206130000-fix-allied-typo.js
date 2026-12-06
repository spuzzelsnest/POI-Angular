'use strict';

// The media types were seeded as "Alied Photos" and "Alied Film".
const renames = [
  ['Alied Photos', 'Allied Photos'],
  ['Alied Film', 'Allied Film'],
];

module.exports = {
  up: async (queryInterface) => {
    for (const [from, to] of renames) {
      await queryInterface.bulkUpdate('tblMediaTypes', { type: to }, { type: from });
    }
  },

  down: async (queryInterface) => {
    for (const [from, to] of renames) {
      await queryInterface.bulkUpdate('tblMediaTypes', { type: from }, { type: to });
    }
  },
};
