import { getActivity } from './tracking.service.js'

export async function activity(req, res) {
  res.json(await getActivity(req.user.id))
}
