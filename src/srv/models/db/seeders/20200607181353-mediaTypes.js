'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    
      return queryInterface.bulkInsert('tblMediaTypes', [
    {
        type: 'Allied Photos'
      },{
        type: 'Axis Photos'  
      },{
        type: 'Allied Film'  
      },{
        type: 'Axis Film'  
      }],{});

  },

  down: (queryInterface, Sequelize) => {

      return queryInterface.bulkDelete('tblMediaTypes', null, {});

  }
};