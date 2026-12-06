import models from '../models/index.js';

// Express 5 passes rejected promises from async handlers to the error handler.
class LogicController {
  async getCats(req, res) {
    const cats = await models.tblMediaTypes.findAll({
      attributes: ['id', 'type'],
      order: [['id', 'ASC']],
    });
    res.status(200).json({ cats });
  }

  async getFootage(req, res) {
    const data = await models.tblFootages.findAll({
      include: [
        {
          model: models.tblMediaTypes,
          attributes: ['id', 'type'],
          required: true,
        },
      ],
      where: {
        published: true,
      },
    });
    res.status(200).json({ data });
  }
}

const logicController = new LogicController();
export default logicController;
