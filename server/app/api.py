from flask import Blueprint, jsonify, request
from .db import get_db

bp = Blueprint("api", __name__, url_prefix="/api")

# these are the api routes for our application
# each is an API to get data from our db as a json file

@bp.route("/hospitals")
def hospitals():

    # get the state we're looking for
    # this is a query parameter, which will be appended to the url when the user takes an action
    # use for filtering
    state = request.args.get("state")
    db = get_db()

    # if it exists, get first 50 associated with that state
    if state:
        rows = db.execute(
                """
                SELECT facility_id,
                facility_name,
                citytown,
                state,
                hospital_overall_rating
                FROM hospitals
                WHERE state = ?
                LIMIT 50
                """,
                (state,)
                ).fetchall()

    # otherwise just return the hosptials for all the states (first 50)
    else: 
        rows = db.execute(
                """
                SELECT facility_id,
                facility_name,
                citytown,
                state,
                hospital_overall_rating
                FROM hospitals
                LIMIT 50
                """
                ).fetchall()
    
    hospitals = [dict(row) for row in rows]

    return jsonify(hospitals)


@bp.route("/hospitals/<facility_id>")
def hospital_detail(facility_id):

    # this uses a path parameter, so the id is part of the route itself
    # used for identifying a specific resource
    db = get_db()

    # accept anything in the final part of the url as the facility_id, and use it here
    row = db.execute(
            "SELECT * FROM hospitals WHERE facility_id = ?",
            (facility_id,)
            ).fetchone()

    # if we can't find the hospital
    if row is None:
        return {"error": "Hospital not found"}, 404

    return jsonify(dict(row))


@bp.route("/states")
def states():

    db = get_db()

    # get all the unique states that exist in our db
    rows = db.execute(
            """
            SELECT DISTINCT state
            FROM hospitals
            ORDER BY state
            """
            ).fetchall()

    states = [row["state"] for row in rows]

    return jsonify(states)

