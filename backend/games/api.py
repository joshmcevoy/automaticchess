from django.http import JsonResponse
from django.db.models import Q

from bots.serializers import serializeBot

from .models import Game

def getMovesJSON(game):
    moves = [
        {
            "id": move.id,
            "moveNum": move.moveNum,
            "move": move.move
        }
        for move in game.moves.all()
    ]
    return moves

def getGameInfoJSON(game):
    gameInfo = {
            "id": game.id,
            "gameid": game.gameid,
            "white": serializeBot(game.white),
            "black": serializeBot(game.black),
            "winner": serializeBot(game.winner) if game.winner is not None else None,
            "ongoing": game.winner is None and game.isDraw is False,
            "isDraw": game.isDraw,
            "timestamp": game.timestamp,
            "moves": getMovesJSON(game)
        }

    return gameInfo

# Get page of games. Optionally by botid
# api/games
# Arguments:
# ?botid=x
# ?offset=x     default 0
# ?limit=x      default 10
def getGames(request):
    botId = request.GET.get("botid", None)
    limit = int(request.GET.get("limit", 10))
    offset = int(request.GET.get("offset", 0))
    order = request.GET.get("order", "asc")

    games = (Game.objects.select_related("white", "black", "winner").prefetch_related("moves"))

    # filter by botid if provided
    if botId is not None:
        games = games.filter(
            Q(white__playerid=botId) |
            Q(black__playerid=botId)
        )

    gameTotal = games.count()

    games = games.order_by("-id") if order == "desc" else games.order_by("id")

    # filter to limit and offset
    games = games[offset:offset + limit]

    if len(games) == 0:
        return JsonResponse({"error": "No games found"}, status=404)

    gameInfo = [ getGameInfoJSON(game) for game in games ]

    results = {
        "total": gameTotal,
        "games": gameInfo
    }

    return JsonResponse(results, safe=False)

# Get game by id
# api/games/<gameid>
def getGame(request, gameId):
    try:
        game = (Game.objects.select_related("white", "black", "winner").prefetch_related("moves").get(gameid = gameId))
    except Game.DoesNotExist:
         return JsonResponse({"error": "Game not found"}, status=404)

    return JsonResponse(getGameInfoJSON(game), safe=False)

# Get latest game
# By default get newest row in games table
# api/games/latest
# Arguments:
# ?ongoing=<bool> if true, get newest row that is "ongoing"
#                 (no winner and not drawn). defaults to false
def getLatestGame(request):
    ongoing = request.GET.get("ongoing", "false").lower() == "true"

    games = (Game.objects.select_related("white", "black", "winner").prefetch_related("moves"))

    if ongoing:
        games = games.filter(
            winner__isnull=True,
            isDraw=False
        )

    game = games.order_by("-id").first()

    if game is None:
        return JsonResponse({"error": "Game not found"}, status=404)

    return JsonResponse(getGameInfoJSON(game), safe=False)
