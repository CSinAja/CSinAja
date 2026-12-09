const router = require('express').Router();
const Controller = require('../controllers/Controller');
const authentication = require('../middlewares/authentication');

router.get('/', (req, res) => res.send('CSinAja server is running'));
router.post('/login', Controller.login);

// route di bawah ini wajib login
router.use(authentication);
router.post('/logout', Controller.logout);
router.post('/conversations/:conversationId/smart-replies', Controller.smartReplies);

module.exports = router;
