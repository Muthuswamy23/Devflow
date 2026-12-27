const Notification = require("../models/Notification")

const createNotification = async ({
    message,
    type,
    user,
    relatedEntity
}) => {

    const notification = await Notification({
        message,
        type,
        user,
        relatedEntity
    })
    await notification.save()
}

module.exports = {
    createNotification
}