package core

func Cron(c *Core) {
	//c.cron.Every(5).Seconds().Do(c.ExpireMoneyOrder)
	// c.cron.Every(1).Day().At("12:00").Do(c.notifyAlmostDueExpenses)
	// c.cron.Every(1).Day().At("12:00").Do(c.notifyPastDueExpenses)
	// c.cron.Every(1).Day().At("06:00").Do(c.deactivateExpiredScholarshipPrograms)
	// 30 days
	//two weeks

	c.cron.StartAsync()
}
