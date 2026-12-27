## A TASK ON ANOTHER THREAD WAITED FOR ON THE GAME'S OWN, without the two standing still for good. In this renderer (gl_compatibility) a picture made beside is handed to the picture card by the
## game's own thread; a game that waits for the task with WorkerThreadPool.wait_for_task_completion alone hands nothing over, and the task waits for that: nothing moves again. So what is
## asked for is handed over while it waits. (Found 26 Dec 2026: out of town by SAVE AND EXIT while the level ahead was being read, portal_ahead.gd; `tools/test_page_finger.py --hurry=3`.)
## Only on the game's own thread, and only where the wait cannot be spread over frames.
extends RefCounted


static func done(id: int) -> void:
	while not WorkerThreadPool.is_task_completed(id):
		RenderingServer.force_sync()
		OS.delay_usec(300)
	WorkerThreadPool.wait_for_task_completion(id)
