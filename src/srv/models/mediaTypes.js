export default (sequelize, DataTypes) => {
  const mediaTypes = sequelize.define(
    'tblMediaTypes',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      type: DataTypes.STRING,
    },
    { timestamps: false },
  );

  mediaTypes.associate = (models) => {
    mediaTypes.hasMany(models.tblFootages, {
      foreignKey: 'typeId',
      sourceKey: 'id',
    });
  };

  return mediaTypes;
};
