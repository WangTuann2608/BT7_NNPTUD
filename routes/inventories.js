var express = require('express');
var router = express.Router();
let mongoose = require('mongoose')
let inventorySchema = require('../schemas/inventories')

router.get('/', async function (req, res, next) {
  let data = await inventorySchema.find({}).populate({ path: 'product' })
  res.send(data)
})

router.get('/:id', async function (req, res, next) {
  try {
    let result = await inventorySchema.findById(req.params.id).populate({ path: 'product' })
    if (result) {
      res.status(200).send(result)
    } else {
      res.status(404).send({
        message: 'ID NOT FOUND'
      })
    }
  } catch (error) {
    res.status(404).send({
      message: 'ID NOT FOUND'
    })
  }
})

router.post('/add-stock', async function (req, res, next) {
  try {
    let { product, quantity } = req.body
    if (!mongoose.Types.ObjectId.isValid(product) || !Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).send({ message: 'INVALID PRODUCT OR QUANTITY' })
    }

    let result = await inventorySchema.findOneAndUpdate(
      { product: product },
      { $inc: { stock: Number(quantity) } },
      { new: true }
    ).populate({ path: 'product' })

    if (!result) {
      return res.status(404).send({ message: 'INVENTORY NOT FOUND' })
    }

    res.status(200).send(result)
  } catch (error) {
    res.status(500).send({ message: error.message })
  }
})

router.post('/remove-stock', async function (req, res, next) {
  try {
    let { product, quantity } = req.body
    if (!mongoose.Types.ObjectId.isValid(product) || !Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).send({ message: 'INVALID PRODUCT OR QUANTITY' })
    }

    let result = await inventorySchema.findOneAndUpdate(
      { product: product, stock: { $gte: Number(quantity) } },
      { $inc: { stock: -Number(quantity) } },
      { new: true }
    ).populate({ path: 'product' })

    if (!result) {
      return res.status(400).send({ message: 'NOT ENOUGH STOCK OR INVENTORY NOT FOUND' })
    }

    res.status(200).send(result)
  } catch (error) {
    res.status(500).send({ message: error.message })
  }
})

router.post('/reservation', async function (req, res, next) {
  try {
    let { product, quantity } = req.body
    if (!mongoose.Types.ObjectId.isValid(product) || !Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).send({ message: 'INVALID PRODUCT OR QUANTITY' })
    }

    let result = await inventorySchema.findOneAndUpdate(
      { product: product, stock: { $gte: Number(quantity) } },
      { $inc: { stock: -Number(quantity), reserved: Number(quantity) } },
      { new: true }
    ).populate({ path: 'product' })

    if (!result) {
      return res.status(400).send({ message: 'NOT ENOUGH STOCK OR INVENTORY NOT FOUND' })
    }

    res.status(200).send(result)
  } catch (error) {
    res.status(500).send({ message: error.message })
  }
})

router.post('/sold', async function (req, res, next) {
  try {
    let { product, quantity } = req.body
    if (!mongoose.Types.ObjectId.isValid(product) || !Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).send({ message: 'INVALID PRODUCT OR QUANTITY' })
    }

    let result = await inventorySchema.findOneAndUpdate(
      { product: product, reserved: { $gte: Number(quantity) } },
      { $inc: { reserved: -Number(quantity), soldCount: Number(quantity) } },
      { new: true }
    ).populate({ path: 'product' })

    if (!result) {
      return res.status(400).send({ message: 'NOT ENOUGH RESERVED OR INVENTORY NOT FOUND' })
    }

    res.status(200).send(result)
  } catch (error) {
    res.status(500).send({ message: error.message })
  }
})

module.exports = router;