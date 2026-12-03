from django.http import JsonResponse
from .serializers import serializeBot
from .models import Bot

def getBots(request):
    limit = int(request.GET.get("limit", 10))
    offset = int(request.GET.get("offset", 0))
    order = request.GET.get("order", "asc")

    bots = (Bot.objects.all())
    bots = bots.order_by("-id") if order == "desc" else bots.order_by("id")

    bots = bots[offset:offset + limit]

    if len(bots) == 0:
        return JsonResponse({"error": "No bots found"}, status=404)

    results = {
        "total": Bot.objects.count(),
        "bots": [serializeBot(bot) for bot in bots]
    }

    return JsonResponse(results, safe=False)

def getBot(request, botId):
    try:
        bot = Bot.objects.get(playerid = botId)
    except Bot.DoesNotExist:
        return JsonResponse({"error": "Bot not found"}, status=404)

    return JsonResponse(serializeBot(bot), safe=False)
