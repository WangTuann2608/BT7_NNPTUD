let mongoose = require('mongoose');

let productSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            unique: true
        },
        slug: {
            type: String,
            required: true,
            unique: true
        },
        price: {
            type: Number,
            default: 0
        },
        description: {
            type: String,
            default: ""
        },
        category: {
            type: mongoose.Types.ObjectId,
            ref:'category',
            required: true
        },
        images: {
            type: [String],
            default: ["https://smithcodistributing.com/wp-content/themes/hello-elementor/assets/default_product.png"]
        },
        isDeleted:{
            type:Boolean,
            default:false
        }
    }, {
    timestamps: true
})

productSchema.pre('save', function () {
    this.$locals.wasNew = this.isNew;
})

productSchema.post('save', async function (doc) {
    if (doc.$locals && doc.$locals.wasNew) {
        const inventorySchema = require('./inventories');
        await inventorySchema.findOneAndUpdate(
            { product: doc._id },
            { $setOnInsert: { product: doc._id } },
            { upsert: true, new: true }
        )
    }
})

module.exports = mongoose.model('product', productSchema)