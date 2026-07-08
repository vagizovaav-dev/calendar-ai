def analyze_schedule(meetings):

    if not meetings:
        return "Сегодня встреч нет. Команда свободна."


    total = len(meetings)


    employees = {}


    for meeting in meetings:

        for person in meeting["participants"]:

            if person not in employees:

                employees[person] = 0

            employees[person] += 1



    busiest = max(
        employees,
        key=employees.get
    )


    return f"""
🤖 AI Assistant анализ:

Всего встреч сегодня: {total}

Самый загруженный сотрудник:
{busiest}

Количество его встреч:
{employees[busiest]}

Рекомендация:
Рассмотреть перенос части встреч,
чтобы снизить нагрузку и оставить время
на глубокую работу.
"""