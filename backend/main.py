from fastapi import FastAPI
from pydantic import BaseModel
import sqlite3

from database import connection, cursor

from fastapi.middleware.cors import CORSMiddleware


from ai_assistant import analyze_schedule


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Meeting(BaseModel):

    title: str
    participants: list[str]
    date: str
    start: str
    end: str



@app.get("/")
def home():

    return {
        "message":
        "Calendar API works"
    }



@app.get("/meetings")
def get_meetings():


    cursor.execute(
        "SELECT * FROM meetings"
    )


    rows = cursor.fetchall()


    meetings=[]


    for row in rows:

        meetings.append({

            "id": row[0],

            "title": row[1],

            "participants":
            row[2].split(","),

            "date": row[3],

            "start": row[4],

            "end": row[5]

        })


    return meetings


@app.post("/meetings")
def create_meeting(meeting: Meeting):



    cursor.execute(
        """
        SELECT *
        FROM meetings
        WHERE date = ?
        """,
        (
            meeting.date,
        )
    )


    existing_meetings = cursor.fetchall()




    for old in existing_meetings:


        old_participants = old[2].split(",")



        common_people = (
            set(old_participants)
            &
            set(meeting.participants)
        )



        time_conflict = (

            meeting.start < old[5]

            and

            meeting.end > old[4]

        )


        if common_people and time_conflict:


            return {

                "error":
                "Нельзя создать встречу. Один из участников уже занят.",

                "busy_users":
                list(common_people),

                "busy_time":
                f"{old[4]} - {old[5]}"

            }





    cursor.execute(
        """
        INSERT INTO meetings
        (
        title,
        participants,
        date,
        start,
        end
        )

        VALUES (?, ?, ?, ?, ?)

        """,

        (

            meeting.title,

            ",".join(
                meeting.participants
            ),

            meeting.date,

            meeting.start,

            meeting.end

        )
    )


    connection.commit()





    return {

        "message":
        "Meeting created"

    }

@app.delete("/meetings/{meeting_id}")
def delete_meeting(meeting_id: int):

    cursor.execute(
        "DELETE FROM meetings WHERE id=?",
        (meeting_id,)
    )

    connection.commit()

    return {
        "message": "Meeting deleted"
    }


@app.get("/ai-analysis")
def ai_analysis():

    cursor.execute(
        """
        SELECT *
        FROM meetings
        """
    )

    rows = cursor.fetchall()


    meetings=[]


    for row in rows:

        meetings.append({

            "title":row[1],

            "participants":row[2],

            "date":row[3],

            "start":row[4],

            "end":row[5]

        })


    result = analyze_schedule(meetings)


    return {

        "analysis":result

    }