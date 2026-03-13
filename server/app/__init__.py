import os
from flask import Flask
from . import db
from . import api

def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        SECRET_KEY='dev',
        # this runs from the server folder
        DATABASE="file:hospital_quality.db?mode=ro",
    )

    if test_config is None:
        # load the instance config, if it exists, when not testing
        app.config.from_pyfile('config.py', silent=True)
    else:
        # load the test config if passed in
        app.config.from_mapping(test_config)

    # ensure the instance folder exists
    os.makedirs(app.instance_path, exist_ok=True)

    db.init_app(app)
    # put the routes in this file that is connected here, instead of many routes all in this file
    # allows us to split some routes into modules
    app.register_blueprint(api.bp)

    return app
