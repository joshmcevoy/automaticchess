from django.http import JsonResponse
from django.db.models import Count, Q

from games.models import Game
from .serializers import serializeBot
from .models import Bot

# Calculate statistics for a bot
# Includes:
#   - Total games
#   - Completed games (games that have either a winnerid or isDraw=true)
#   - Wins, losses & draws
#   - Last 5 completed games & results (to add)
def calculateBotStats(botId):
    games = Game.objects.filter(
        Q(white__playerid=botId) |
        Q(black__playerid=botId)
    )

    stats = games.aggregate(
        totalGames=Count("id"),

        completedGames=Count(
            "id",
            filter=Q(winner__isnull=False) | Q(isDraw=True),
        ),

        wins=Count("id", filter=Q(winner_id=botId)),

        draws=Count("id", filter=Q(isDraw=True)),

        losses=Count(
            "id",
            filter=Q(winner__isnull=False) & ~Q(winner_id=botId),
        ),
    )

    games = games.filter(
        Q(winner__isnull=False) | Q(isDraw=True)
    ).order_by("-id")[:5]

    last5games = [
        {
            "gameid": game.gameid,
            "result": (
                "draw" if game.isDraw
                else "win" if game.winner_id == int(botId)
                else "loss"
            )
        }
        for game in games
    ]

    stats["ongoingGames"] = stats["totalGames"] - stats["completedGames"]
    stats["last5Games"] = last5games

    return stats

def calculateBotRank(bot):
    botsAhead = Bot.objects.filter(
        Q(elo__gt=bot.elo) |
        Q(elo=bot.elo, id__lt=bot.id)
    ).count()

    return botsAhead + 1

# Get page of bots
# api/bots
# ?offset=x     default 0
# ?limit=x      default 10
# ?order=x      default asc; options: asc, desc
# ?sortby=x     default id; options: id, elo
def getBots(request):
    limit = int(request.GET.get("limit", 10))
    offset = int(request.GET.get("offset", 0))
    order = request.GET.get("order", "asc")
    sortby = request.GET.get("sortby", "id")

    if sortby not in {"id", "elo"}:
        return JsonResponse(
            {"error": "sortby must be id or elo"},
            status=400
        )

    if order not in {"asc", "desc"}:
        return JsonResponse(
            {"error": "order must be asc or desc"},
            status=400
        )

    sortfield = f"-{sortby}" if order == "desc" else sortby

    # if sorting by elo and two bots have even scores, default to id
    bots = Bot.objects.order_by(sortfield, "id")

    bots = bots[offset:offset + limit]

    if len(bots) == 0:
        return JsonResponse({"error": "No bots found"}, status=404)

    botResults = []

    for bot in bots:
        botData = serializeBot(bot)
        botData["stats"] = calculateBotStats(bot.playerid)
        botResults.append(botData)

    results = {
        "total": Bot.objects.count(),
        "bots": botResults
    }

    return JsonResponse(results, safe=False)

def getBot(request, botId):
    try:
        bot = Bot.objects.get(playerid = botId)

        botData = serializeBot(bot)
        botData["rank"] = calculateBotRank(bot)
        botData["stats"] = calculateBotStats(botId)

        return JsonResponse(botData)

    except Bot.DoesNotExist:
        return JsonResponse({"error": "Bot not found"}, status=404)
