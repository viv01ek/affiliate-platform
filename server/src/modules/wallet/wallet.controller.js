import { getWallet } from './wallet.service.js'

export async function wallet(req, res) {
  res.json(await getWallet(req.user.id))
}
